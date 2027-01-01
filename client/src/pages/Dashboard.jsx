import { Link } from 'react-router-dom';
import { Loader } from '../components/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, error, loading } = useFetch('/dashboard');

  return (
    <>
      <h1>Welcome, {user.name}</h1>
      {!user.skills.length && (
        <p className="alert">Add your skills in your <Link to="/profile">profile</Link> to get matched.</p>
      )}
      <Loader loading={loading} error={error}>
        {() => (
          <>
            <div className="grid stats">
              {[
                ['Projects published', data.stats.projects],
                ['Projects joined', data.stats.joined],
                ['Requests to answer', data.stats.pendingIncoming],
                ['Awaiting reply', data.stats.pendingOutgoing],
                ['Connections', data.stats.connections],
              ].map(([label, value]) => (
                <div key={label} className="card"><strong>{value}</strong><span>{label}</span></div>
              ))}
            </div>
            <h2>Recently updated projects</h2>
            {!data.recent.length && <p className="muted">Nothing yet.</p>}
            <ul>
              {data.recent.map((p) => (
                <li key={p._id}><Link to={`/projects/${p._id}/workspace`}>{p.title}</Link>, {new Date(p.updatedAt).toLocaleDateString()}</li>
              ))}
            </ul>
            <h2>Projects that match your skills</h2>
            {!data.recommended.length && <p className="muted">No matching projects yet.</p>}
            <ul>
              {data.recommended.map((project) => (
                <li key={project._id}>
                  <Link to="/projects">{project.title}</Link> by {project.owner.name}: {project.match.percentage}% match
                </li>
              ))}
            </ul>
            <h2>Your connections</h2>
            {!data.connections.length && <p className="muted">No connections yet.</p>}
            <ul>
              {data.connections.map((person) => (
                <li key={person._id}><Link to={`/developers/${person._id}`}>{person.name}</Link> ({person.email})</li>
              ))}
            </ul>
          </>
        )}
      </Loader>
    </>
  );
}
