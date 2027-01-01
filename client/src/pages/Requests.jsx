import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api/client.js';
import { ErrorMessage, Loader } from '../components/Status.jsx';
import { useFetch } from '../hooks/useFetch.js';

function RequestCard({ request, person, direction, actions }) {
  return (
    <article className="card stack">
      <h3>
        {direction} {person ? <Link to={`/developers/${person._id}`}>{person.name}</Link> : 'a removed user'}{' '}
        <span className={`badge ${request.status}`}>{request.status}</span>
      </h3>
      {request.project && <p className="muted">Project: {request.project.title}</p>}
      <p>{request.message}</p>
      {person?.email && <p>Email: <a href={`mailto:${person.email}`}>{person.email}</a></p>}
      {actions}
    </article>
  );
}

export default function Requests() {
  const { data, error, loading, reload } = useFetch('/requests');
  const [actionError, setActionError] = useState('');

  async function run(action) {
    setActionError('');
    try {
      await action();
    } catch (err) {
      setActionError(errorMessage(err));
    }
    reload(); // refresh even after an error, since the list may be out of date
  }

  const respond = (id, status) => run(() => api.patch(`/requests/${id}`, { status }));
  const cancel = (id) => run(() => api.delete(`/requests/${id}`));

  return (
    <>
      <h1>Collaboration requests</h1>
      <ErrorMessage>{actionError}</ErrorMessage>
      <Loader loading={loading} error={error}>
        {() => (
          <>
            <h2>Received</h2>
            {!data.incoming.length && <p className="muted">Nothing received yet.</p>}
            <div className="grid">
              {data.incoming.map((request) => (
                <RequestCard
                  key={request._id}
                  request={request}
                  person={request.sender}
                  direction="From"
                  actions={request.status === 'Pending' && (
                    <div className="row">
                      <button onClick={() => respond(request._id, 'Accepted')}>Accept</button>
                      <button className="danger" onClick={() => respond(request._id, 'Rejected')}>Reject</button>
                    </div>
                  )}
                />
              ))}
            </div>
            <h2>Sent</h2>
            {!data.outgoing.length && <p className="muted">You have not sent any requests.</p>}
            <div className="grid">
              {data.outgoing.map((request) => (
                <RequestCard
                  key={request._id}
                  request={request}
                  person={request.receiver}
                  direction="To"
                  actions={request.status === 'Pending' && (
                    <button className="secondary" onClick={() => cancel(request._id)}>Cancel request</button>
                  )}
                />
              ))}
            </div>
          </>
        )}
      </Loader>
    </>
  );
}
