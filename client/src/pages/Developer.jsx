import { useParams } from 'react-router-dom';
import RequestForm from '../components/RequestForm.jsx';
import Skills from '../components/Skills.jsx';
import { Loader } from '../components/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';

export default function Developer() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error, loading } = useFetch(`/developers/${id}`);

  return (
    <Loader loading={loading} error={error}>
      {() => {
        const { developer } = data;
        return (
          <article className="card stack">
            <h1>{developer.name}</h1>
            <p>{developer.bio || 'No bio yet.'}</p>
            {developer.lookingFor && <p>Looking for: {developer.lookingFor}</p>}
            {developer.email && <p>Email: <a href={`mailto:${developer.email}`}>{developer.email}</a></p>}
            <Skills skills={developer.skills} />
            {developer._id !== user._id && <RequestForm key={developer._id} receiverId={developer._id} />}
          </article>
        );
      }}
    </Loader>
  );
}
