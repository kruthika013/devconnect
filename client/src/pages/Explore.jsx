import { useState } from 'react';
import { Link } from 'react-router-dom';
import Skills from '../components/Skills.jsx';
import { Loader } from '../components/Status.jsx';
import { useFetch } from '../hooks/useFetch.js';

export default function Explore() {
  const [q, setQ] = useState('');
  const [skills, setSkills] = useState('');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ q, skills, page });
  const { data, error, loading } = useFetch(`/developers?${params}`);

  // Any change to the search goes back to the first page.
  const search = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  return (
    <>
      <h1>Explore developers</h1>
      <div className="row filters">
        <label>Search<input value={q} onChange={search(setQ)} placeholder="Name, bio or role" /></label>
        <label>Skills (comma separated)<input value={skills} onChange={search(setSkills)} placeholder="React, Node.js" /></label>
      </div>
      <Loader loading={loading} error={error}>
        {() => (
          <>
            {!data.developers.length && <p className="muted">No developers match your search.</p>}
            <div className="grid">
              {data.developers.map((developer) => (
                <article key={developer._id} className="card">
                  <h3><Link to={`/developers/${developer._id}`}>{developer.name}</Link></h3>
                  <p>{developer.bio}</p>
                  {developer.lookingFor && <p className="muted">Looking for: {developer.lookingFor}</p>}
                  <Skills skills={developer.skills} matched={skills.split(',').map((s) => s.trim())} />
                </article>
              ))}
            </div>
            {data.totalPages > 1 && (
              <div className="row">
                <button className="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span>Page {data.page} of {data.totalPages}</span>
                <button className="secondary" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </Loader>
    </>
  );
}
