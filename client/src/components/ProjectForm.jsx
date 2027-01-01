import { useState } from 'react';
import { api, errorMessage } from '../api/client.js';
import { ErrorMessage } from './Status.jsx';

/** Creates a project, or edits one when `project` is provided. */
export default function ProjectForm({ project, onSaved, onCancel }) {
  const [values, setValues] = useState({
    title: project?.title ?? '',
    description: project?.description ?? '',
    requiredSkills: project?.requiredSkills.join(', ') ?? '',
    status: project?.status ?? 'Open',
    category: project?.category ?? 'Other',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const field = (name) => ({
    value: values[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const body = { ...values, requiredSkills: values.requiredSkills.split(',') };
    try {
      await (project ? api.put(`/projects/${project._id}`, body) : api.post('/projects', body));
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card stack">
      <h2>{project ? 'Edit project' : 'New project'}</h2>
      <label>Title<input {...field('title')} required maxLength={100} /></label>
      <label>Description<textarea {...field('description')} required maxLength={1000} rows={3} /></label>
      <label>Required skills (comma separated)<input {...field('requiredSkills')} required /></label>
      <label>
        Category
        <select {...field('category')}>
          {['Web', 'Mobile', 'Data', 'AI', 'Other'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>
        Status
        <select {...field('status')}>
          <option>Open</option>
          <option>Closed</option>
        </select>
      </label>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="row">
        <button disabled={busy}>Save project</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
