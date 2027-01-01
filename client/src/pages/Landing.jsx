import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  ['Skill matching', 'See a match percentage and the skills still missing.'],
  ['Collaboration requests', 'Invite developers or ask to join a project.'],
  ['Project workspace', 'Upload, edit and download files with your team.'],
];
const STEPS = ['Create your profile', 'Publish or join a project', 'Work together'];

export default function Landing() {
  const { user } = useAuth();
  const start = user ? '/dashboard' : '/register';
  const jump = (id) => () => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <section className="hero">
        <h1>Connect developers,<br /><em>build together</em></h1>
        <p>Find people whose skills complete yours, then share one workspace for your project.</p>
        <div className="cta">
          <Link className="button" to={start}>{user ? 'Go to dashboard' : 'Create your profile'}</Link>
          <button className="secondary" onClick={jump('features')}>See features</button>
          <button className="secondary" onClick={jump('steps')}>How it works</button>
        </div>
      </section>

      <section id="features" className="band">
        <h2>Everything your team needs to <em>get started</em></h2>
        <div className="grid">
          {FEATURES.map(([title, body]) => (
            <article className="card" key={title}><h3>{title}</h3><p>{body}</p></article>
          ))}
        </div>
      </section>

      <section id="steps" className="band">
        <h2>How it works</h2>
        <ol className="grid steps">
          {STEPS.map((step, i) => <li className="card" key={step}><strong>{i + 1}</strong>{step}</li>)}
        </ol>
      </section>

      <section className="band closing card">
        <h2>Your next teammate is a skill match away</h2>
        <Link className="button" to={start}>{user ? 'Open DevConnect' : 'Get started'}</Link>
      </section>
    </>
  );
}
