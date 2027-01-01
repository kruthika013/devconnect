import { useState } from 'react';
import { api, errorMessage } from '../api/client.js';
import Skills from '../components/Skills.jsx';
import { ErrorMessage } from '../components/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const SKILLS = [
  'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Angular', 'Vue', 'Node.js', 'Express',
  'Java', 'Spring Boot', 'Python', 'Django', 'C', 'C++', 'C#', 'PHP', 'MongoDB', 'MySQL',
  'PostgreSQL', 'Git', 'Docker', 'AWS', 'Figma', 'Machine Learning',
];

export default function Profile() {
  const { user, setUser } = useAuth();
  const [values, setValues] = useState({ name: user.name, bio: user.bio, lookingFor: user.lookingFor });
  const [skills, setSkills] = useState(user.skills);
  const [other, setOther] = useState(null); // null = box hidden
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState({ saved: false, error: '' });

  const field = (name) => ({
    value: values[name],
    onChange: (e) => {
      setValues({ ...values, [name]: e.target.value });
      setStatus({ saved: false, error: '' });
    },
  });

  function addSkill(skill) {
    if (skill && !skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      setSkills([...skills, skill]);
      setStatus({ saved: false, error: '' });
    }
  }

  function addOther() {
    addSkill(other.trim());
    setOther(null);
  }

  function removeSkill(skill) {
    setSkills(skills.filter((s) => s !== skill));
    setStatus({ saved: false, error: '' });
  }

  function cancel() {
    setValues({ name: user.name, bio: user.bio, lookingFor: user.lookingFor });
    setSkills(user.skills);
    setOther(null);
    setStatus({ saved: false, error: '' });
    setEditing(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const { data } = await api.put('/developers/me', { ...values, skills: [...skills, other ?? ''] });
      setOther(null);
      setUser(data.user);
      setSkills(data.user.skills);
      setStatus({ saved: true, error: '' });
      setEditing(false);
    } catch (error) {
      setStatus({ saved: false, error: errorMessage(error) });
    }
  }

  // Read-only view: plain text, so it cannot be mistaken for the edit form.
  if (!editing) {
    return (
      <div className="card stack profile">
        <div className="profile-head">
          <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
          <div>
            <h1>{user.name}</h1>
            <p className="muted">{user.email}</p>
          </div>
        </div>
        {status.saved && <p className="alert success">Profile saved</p>}
        <dl>
          <dt>Bio</dt>
          <dd>{user.bio || <span className="muted">Not added yet</span>}</dd>
          <dt>Looking for</dt>
          <dd>{user.lookingFor || <span className="muted">Not added yet</span>}</dd>
          <dt>Skills</dt>
          <dd><Skills skills={user.skills} /></dd>
        </dl>
        <div className="row">
          <button type="button" onClick={() => { setEditing(true); setStatus({ saved: false, error: '' }); }}>
            Edit profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card stack profile">
      <h1>Edit profile</h1>
      <label>Name<input {...field('name')} required minLength={2} maxLength={60} /></label>
      <label>Bio<textarea {...field('bio')} rows={3} maxLength={500} /></label>
      <label>Looking for<input {...field('lookingFor')} maxLength={100} placeholder="e.g. React developer" /></label>

      <label>
        Add a skill
        <select value="" onChange={(e) => (e.target.value === 'Other' ? setOther('') : addSkill(e.target.value))}>
          <option value="">Choose a skill</option>
          {SKILLS.filter((s) => !skills.some((own) => own.toLowerCase() === s.toLowerCase())).map((s) => (
            <option key={s}>{s}</option>
          ))}
          <option value="Other">Other</option>
        </select>
      </label>
      {other !== null && (
        <div className="row">
          <input
            aria-label="Other skill"
            placeholder="Type your skill"
            maxLength={30}
            autoFocus
            value={other}
            onChange={(e) => setOther(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault(); // do not submit the whole form
                addOther();
              }
            }}
          />
          <button type="button" className="secondary" onClick={addOther}>Add skill</button>
        </div>
      )}
      <ul className="tags">
        {skills.map((skill) => (
          <li key={skill} className="tag">
            {skill}{' '}
            <button type="button" className="link" aria-label={`Remove ${skill}`} onClick={() => removeSkill(skill)}>
              ×
            </button>
          </li>
        ))}
      </ul>

      <ErrorMessage>{status.error}</ErrorMessage>
      <div className="row">
        <button>Save profile</button>
        <button type="button" className="secondary" onClick={cancel}>Cancel</button>
      </div>
    </form>
  );
}
