import { Link, useParams } from 'react-router-dom';
import RequestForm from '../components/RequestForm.jsx';
import Skills from '../components/Skills.jsx';
import { Loader } from '../components/Status.jsx';
import { useFetch } from '../hooks/useFetch.js';

export default function Matches() {
  const { id } = useParams();
  const { data, error, loading } = useFetch(`/projects/${id}/matches`);

  return (
    <Loader loading={loading} error={error}>
      {() => (
        <>
          <h1>Matches for {data.project.title}</h1>
          <p className="muted">Requires: {data.project.requiredSkills.join(', ')}</p>
          {!data.matches.length && <p>No developer has any of these skills yet.</p>}
          <div className="grid">
            {data.matches.map(({ developer, percentage, matched, missing }) => (
              <article key={developer._id} className="card stack">
                <h3><Link to={`/developers/${developer._id}`}>{developer.name}</Link></h3>
                <p><strong>{percentage}% skill match</strong> ({matched.length} of {matched.length + missing.length})</p>
                <progress value={percentage} max="100" aria-label="Skill match" />
                <Skills skills={developer.skills} matched={matched} />
                {missing.length > 0 && <p className="muted">Missing: {missing.join(', ')}</p>}
                {data.project.status === 'Open' && (
                  <RequestForm receiverId={developer._id} projectId={data.project._id} label="Invite" />
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </Loader>
  );
}
