import { useState } from 'react';
import { api, errorMessage } from '../api/client.js';
import ProjectCard from '../components/ProjectCard.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import { ErrorMessage, Loader } from '../components/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';

export default function Projects() {
  const { user } = useAuth();
  const [mine, setMine] = useState(false);
  const [editing, setEditing] = useState(null); // null = closed, 'new', or a project
  const [filter, setFilter] = useState({ q: '', category: '', status: '' });
  const [actionError, setActionError] = useState('');
  const { data, error, loading, reload } = useFetch(`/projects?mine=${mine}`);

  async function handleDelete(project) {
    if (!window.confirm(`Delete "${project.title}"?`)) return;
    setActionError('');
    try {
      await api.delete(`/projects/${project._id}`);
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  const setField = (key) => (e) => setFilter({ ...filter, [key]: e.target.value });
  const visible = (p) =>
    [p.title, p.owner?.name, ...p.requiredSkills].join(' ').toLowerCase().includes(filter.q.trim().toLowerCase()) &&
    (!filter.category || (p.category ?? 'Other') === filter.category) &&
    (!filter.status || p.status === filter.status);

  return (
    <>
      <h1>Project hub</h1>
      <div className="row">
        <button onClick={() => setEditing('new')}>Publish a project</button>
        <label className="inline">
          <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Only my projects
        </label>
      </div>
      <div className="row filters">
        <label>Search title, skill or owner<input value={filter.q} onChange={setField('q')} /></label>
        <label>Category<select value={filter.category} onChange={setField('category')}>
          <option value="">All</option>{['Web', 'Mobile', 'Data', 'AI', 'Other'].map((c) => <option key={c}>{c}</option>)}
        </select></label>
        <label>Status<select value={filter.status} onChange={setField('status')}>
          <option value="">All</option><option>Open</option><option>Closed</option>
        </select></label>
      </div>
      {editing && (
        <ProjectForm
          key={editing._id ?? 'new'}
          project={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      <ErrorMessage>{actionError}</ErrorMessage>
      <Loader loading={loading} error={error}>
        {() => (
          <>
            {!data.projects.filter(visible).length && <p className="muted">No projects found.</p>}
            <div className="grid">
              {data.projects.filter(visible).map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  isOwner={project.owner?._id === user._id}
                  onEdit={() => setEditing(project)}
                  onDelete={() => handleDelete(project)}
                />
              ))}
            </div>
          </>
        )}
      </Loader>
    </>
  );
}
