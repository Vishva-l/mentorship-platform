import Link from 'next/link';

const css = `
.hm{min-height:100vh;display:flex;flex-direction:column;overflow:hidden;padding:26px max(24px,calc((100vw - 1160px)/2));
  background:radial-gradient(circle at 78% 40%,#7c6cff4d,transparent 42%),radial-gradient(circle at 8% 95%,#46d9c52e,transparent 38%),radial-gradient(#ffffff12 1px,transparent 1px) 0 0/28px 28px,#0b0d1f}
.hm nav,.hm .brand,.hm .row,.hm .top{display:flex;align-items:center;gap:12px}
.hm nav{justify-content:space-between}
.hm .brand{font-size:19px;font-weight:700}
.hm .brand i{width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,#ffbd66,#7c6cff,#46d9c5)}
.hm nav a:last-child{border:1px solid #454b85;padding:9px 20px;border-radius:99px}
.hm section{margin:auto 0;display:grid;grid-template-columns:1fr 1.05fr;gap:60px;align-items:center;padding:52px 0}
.hm h1{font-size:clamp(38px,5vw,62px);font-weight:700;line-height:1.12;letter-spacing:-.04em;background:linear-gradient(120deg,#fff 40%,#b9aeff);-webkit-background-clip:text;background-clip:text;color:transparent}
.hm p{color:#b4b9dd;font-size:18px;line-height:1.75;max-width:470px;margin:22px 0 34px}
.hm .row{flex-wrap:wrap}
.hm .row a{padding:15px 28px;border-radius:14px;font-weight:600;border:1px solid #454b85;background:#ffffff08;transition:transform .2s}
.hm .row a:first-child{border-color:transparent;background:linear-gradient(135deg,#8b7bff,#5a47d6);box-shadow:0 14px 34px -10px #8b7bff}
.hm .row a:hover{transform:translateY(-3px)}
.hm ul{display:flex;flex-wrap:wrap;gap:22px;margin-top:36px;font-size:13px;color:#9aa0c8}
.hm li:before{content:●;color:#46d9c5;margin-right:8px}
.hm .stage{position:relative;padding:28px 0}
.hm .win{background:linear-gradient(160deg,#1b1e3f,#111328);border:1px solid #454b8599;border-radius:22px;box-shadow:0 50px 90px -35px #000,0 0 60px -20px #7c6cff80}
.hm .top{padding:15px 20px;border-bottom:1px solid #2c3060;font-size:13px;justify-content:space-between}
.hm .top em{font-style:normal;color:#46d9c5;background:#46d9c51f;padding:3px 10px;border-radius:99px}
.hm pre{padding:28px 24px 56px;font-size:14px;line-height:2.3;overflow-x:auto}
.hm pre em{font-style:normal;color:#b3a6ff}
.hm pre u{text-decoration:none;font-size:11px;padding:3px 8px;border-radius:6px;color:#10122a;background:#ffbd66}
.hm pre u.s{background:#46d9c5}
.hm .faces{position:absolute;right:20px;bottom:44px;display:flex}
.hm .faces b{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;color:#10122a;background:#ffbd66;border:3px solid #15172f}
.hm .faces b+b{background:#46d9c5;margin-left:-12px}
.hm .card{position:absolute;padding:12px 16px;border-radius:16px;font-size:13px;background:#262a55e6;border:1px solid #5a60a8;box-shadow:0 18px 36px -14px #000;animation:float 5s ease-in-out infinite}
.hm .one{top:0;right:-10px}.hm .two{bottom:0;left:-16px;animation-delay:-2.5s}
@keyframes float{50%{transform:translateY(-9px)}}
@media(prefers-reduced-motion:reduce){.hm .card{animation:none}}
@media(max-width:880px){.hm section{grid-template-columns:1fr}.hm .one{right:0}.hm .two{left:0}}
`.replace('content:●', 'content:"●"');

export default function Home() {
  return (
    <main className="hm">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <nav>
        <span className="brand"><i />MentorSpace</span>
        <Link href="/login">Sign in</Link>
      </nav>

      <section>
        <div>
          <h1>Better code starts with a good mentor</h1>
          <p>Meet one-on-one in a private room. Write code together, talk on video and chat as you learn.</p>
          <div className="row">
            <Link href="/register">Create account</Link>
          </div>
          <ul><li>Shared editor</li><li>Video call</li><li>Live chat</li></ul>
        </div>

        <div className="stage" aria-hidden="true">
          <div className="win">
            <div className="top"><span>greet.js</span><em>Live session</em></div>
            <pre>
              <em>function</em> greet(name = {"'friend'"}) {'{'}{'\n'}
              {'  '}<em>const</em> hour = <em>new</em> Date().getHours();  <u>Mentor</u>{'\n'}
              {'  '}<em>const</em> part = hour {'<'} 12 ? {"'morning'"} : {"'day'"};{'\n'}
              {'  '}<em>return</em> {"'Good ' + part + ', ' + name"};  <u className="s">Student</u>{'\n'}
              {'}'}
            </pre>
          </div>
          <div className="faces"><b>M</b><b>S</b></div>
          <div className="card one">Nice. Now try a default value.</div>
          <div className="card two">Done, it works 🚀</div>
        </div>
      </section>
    </main>
  );
}