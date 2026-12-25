
# MentorSpace – 1-on-1 Mentorship Platform

MentorSpace is a web-based mentorship platform that connects mentors and students through private, one-on-one mentoring sessions. It provides a collaborative environment where mentors and students can communicate, share code, and work together in real time.

## 🚀 Live Demo

**Frontend:** [Add your Vercel URL here]

**Backend API:** [https://mentorship-platform-backend-4cra.onrender.com/](https://mentorship-platform-backend-4cra.onrender.com/)

**Backend Health Check:** [https://mentorship-platform-backend-4cra.onrender.com/health](https://mentorship-platform-backend-4cra.onrender.com/health)

## ✨ Features

- User registration and login
- Separate Mentor and Student roles
- Secure authentication using Supabase
- Mentor can create private mentorship sessions
- Students can join sessions using a unique Session ID
- Private one-on-one mentoring rooms
- Real-time communication using Socket.IO
- Collaborative code editor
- Real-time chat functionality
- Video communication using WebRTC
- Session management
- Database storage using Supabase
- Responsive user interface

## 🛠️ Technologies Used

### Frontend

- Next.js
- React.js
- JavaScript
- CSS
- Monaco Editor

### Backend

- Node.js
- Express.js
- Socket.IO
- Helmet
- CORS

### Database and Authentication

- Supabase
- PostgreSQL
- Supabase Authentication
- Row Level Security (RLS)

### Real-Time Communication

- Socket.IO
- WebRTC

### Deployment

- Vercel – Frontend
- Render – Backend
- Supabase – Database and Authentication

## 📁 Project Structure

```text
mentorship-platform/
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── socket.js
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   ├── package.json
│   └── .env.local
│
├── database/
│   └── schema.sql
│
├── PROJECT-GUIDE.md
├── START-HERE.txt
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vishva-l/mentorship-platform.git
```

Open the project folder:

```bash
cd mentorship-platform
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Configure the backend environment variables in a `.env` file.

Required variables:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `PORT`
- `CLIENT_URL`

Example:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
PORT=5000
CLIENT_URL=http://localhost:3000
```

Start the backend server:

```bash
npm run dev
```

The backend server will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend environment variables in a `.env.local` file.

Required variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

[http://localhost:3000](http://localhost:3000)

### 4. Database Setup

1. Create a project in Supabase.
2. Open the Supabase SQL Editor.
3. Open the `database/schema.sql` file from the project.
4. Execute the required SQL setup script.
5. Configure the Supabase Project URL and Publishable Key in the environment files.

The SQL schema creates the required database tables, functions, triggers, indexes, and Row Level Security policies.

## 📖 How to Use the Project

1. Register or log in as a Mentor.
2. Create a private mentorship session.
3. Share the generated Session ID with a student.
4. The student registers or logs in with a Student account.
5. The student enters the Session ID to join the session.
6. Both users enter the same mentorship room.
7. Mentor and student can collaborate through the available communication and coding features.

## 🔐 Security

- Supabase Authentication is used for user authentication.
- Row Level Security (RLS) protects database records.
- Environment variables are used for sensitive configuration.
- Private mentorship sessions are designed for mentor-student collaboration.
- Backend API routes validate requests and handle errors.
- Never upload `.env` or `.env.local` files or secret API keys to GitHub.

## 👨‍💻 Developer

**Vishva Lakhtaria**  
MCA Student  
Web Development Intern – Labmentix

## 📌 Project Purpose

MentorSpace was developed as a full-stack web development project to gain practical experience in building real-world web applications, user authentication, database management, API development, real-time communication, and collaborative online learning environments.

The project aims to make one-on-one online mentorship easier by providing mentors and students with a shared digital space for learning, communication, and collaboration.
