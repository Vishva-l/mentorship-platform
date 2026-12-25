
-- MENTORSPACE: COMPLETE DATABASE SETUP


create extension if not exists pgcrypto;

-- ============================================================
-- 1. TABLES
-- ============================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'New user',
  email text not null unique,
  role text not null default 'student'
    check (role in ('mentor', 'student')),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete set null,
  title text not null,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'completed', 'cancelled')),
  language text not null default 'javascript',
  code text not null default '// Start collaborating here!\n',
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at timestamptz
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 4000),
  created_at timestamptz not null default now()
);

alter table public.messages
add column if not exists reply_to uuid
references public.messages(id) on delete set null;

create table if not exists public.code_snapshots (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  code text not null,
  language text not null default 'javascript',
  saved_at timestamptz not null default now()
);

create table if not exists public.session_attendance (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  left_at timestamptz
);

-- ============================================================
-- 2. INDEXES
-- ============================================================

create index if not exists sessions_mentor_idx
on public.sessions(mentor_id);

create index if not exists sessions_student_idx
on public.sessions(student_id);

create index if not exists messages_session_created_idx
on public.messages(session_id, created_at);

create index if not exists snapshots_session_saved_idx
on public.code_snapshots(session_id, saved_at desc);

-- ============================================================
-- 3. FUNCTIONS AND TRIGGERS
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'New user'),
    new.email,
    case
      when new.raw_user_meta_data ->> 'role' = 'mentor'
      then 'mentor'
      else 'student'
    end
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- Prevent authenticated users from changing their own role.
create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null
     and new.role is distinct from old.role then
    raise exception 'You cannot change your account role';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_profile_role_change
on public.profiles;

create trigger prevent_profile_role_change
before update on public.profiles
for each row
execute function public.prevent_profile_role_change();

-- ============================================================
-- 4. JOIN SESSION FUNCTION
-- ============================================================

create or replace function public.join_session(p_session_id uuid)
returns public.sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  joined_session public.sessions;
begin
  if not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'student'
  ) then
    raise exception 'Only student accounts can join sessions';
  end if;

  update public.sessions
  set
    student_id = auth.uid(),
    status = 'active',
    started_at = coalesce(started_at, now())
  where id = p_session_id
    and status in ('pending', 'active')
    and student_id is null
  returning * into joined_session;

  if joined_session.id is null then
    select *
    into joined_session
    from public.sessions
    where id = p_session_id
      and student_id = auth.uid();
  end if;

  if joined_session.id is null then
    raise exception 'Session not found, already occupied, or unavailable';
  end if;

  return joined_session;
end;
$$;

revoke all on function public.join_session(uuid) from public;
grant execute on function public.join_session(uuid) to authenticated;

-- ============================================================
-- 5. SAVE SESSION CODE FUNCTION
-- ============================================================

create or replace function public.save_session_code(
  p_session_id uuid,
  p_code text,
  p_language text
)
returns void
language sql
security definer
set search_path = public
as $$
  update sessions
  set code = p_code,
      language = p_language
  where id = p_session_id
    and status <> 'completed'
    and auth.uid() in (mentor_id, student_id);
$$;

revoke all on function public.save_session_code(uuid, text, text)
from public;

grant execute on function public.save_session_code(uuid, text, text)
to authenticated;

-- ============================================================
-- 6. ENABLE ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.messages enable row level security;
alter table public.code_snapshots enable row level security;
alter table public.session_attendance enable row level security;

grant select, insert, update
on public.session_attendance to authenticated;

grant delete
on public.sessions to authenticated;

-- ============================================================
-- 7. PROFILES POLICIES
-- ============================================================

drop policy if exists "profiles_read_authenticated"
on public.profiles;

drop policy if exists "profiles_read_self_or_partner"
on public.profiles;

create policy "profiles_read_authenticated"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "profiles_update_own"
on public.profiles;

drop policy if exists "Users can update own profile fix"
on public.profiles;

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- ============================================================
-- 8. SESSIONS POLICIES
-- ============================================================

drop policy if exists "sessions_read_participants"
on public.sessions;

create policy "sessions_read_participants"
on public.sessions
for select
to authenticated
using (
  auth.uid() = mentor_id
  or auth.uid() = student_id
  or (
    status = 'pending'
    and student_id is null
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'student'
    )
  )
);

drop policy if exists "sessions_create_mentor"
on public.sessions;

create policy "sessions_create_mentor"
on public.sessions
for insert
to authenticated
with check (
  auth.uid() = mentor_id
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'mentor'
  )
);

drop policy if exists "sessions_update_participants"
on public.sessions;

drop policy if exists "sessions_update_mentor_only"
on public.sessions;

create policy "sessions_update_mentor_only"
on public.sessions
for update
to authenticated
using (auth.uid() = mentor_id)
with check (auth.uid() = mentor_id);

drop policy if exists "sessions_delete_mentor"
on public.sessions;

create policy "sessions_delete_mentor"
on public.sessions
for delete
to authenticated
using (
  auth.uid() = mentor_id
  and status <> 'active'
);

-- ============================================================
-- 9. MESSAGES POLICIES
-- ============================================================

drop policy if exists "messages_read_participants"
on public.messages;

create policy "messages_read_participants"
on public.messages
for select
to authenticated
using (
  exists (
    select 1
    from public.sessions s
    where s.id = session_id
      and (
        s.mentor_id = auth.uid()
        or s.student_id = auth.uid()
      )
  )
);

drop policy if exists "messages_insert_participants"
on public.messages;

create policy "messages_insert_participants"
on public.messages
for insert
to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1
    from public.sessions s
    where s.id = session_id
      and s.status = 'active'
      and (
        s.mentor_id = auth.uid()
        or s.student_id = auth.uid()
      )
  )
);

-- ============================================================
-- 10. CODE SNAPSHOTS POLICIES
-- ============================================================

drop policy if exists "snapshots_read_participants"
on public.code_snapshots;

create policy "snapshots_read_participants"
on public.code_snapshots
for select
to authenticated
using (
  exists (
    select 1
    from public.sessions s
    where s.id = session_id
      and (
        s.mentor_id = auth.uid()
        or s.student_id = auth.uid()
      )
  )
);

drop policy if exists "snapshots_insert_participants"
on public.code_snapshots;

create policy "snapshots_insert_participants"
on public.code_snapshots
for insert
to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.sessions s
    where s.id = session_id
      and (
        s.mentor_id = auth.uid()
        or s.student_id = auth.uid()
      )
  )
);

-- ============================================================
-- 11. SESSION ATTENDANCE POLICY
-- ============================================================

drop policy if exists attendance_own
on public.session_attendance;

create policy attendance_own
on public.session_attendance
for all
to authenticated
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.sessions s
    where s.id = session_id
      and auth.uid() in (s.mentor_id, s.student_id)
  )
);

-- ============================================================
-- END OF MENTORSPACE DATABASE SETUP
-- ============================================================
