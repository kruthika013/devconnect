import { Link } from 'react-router-dom';
import RequestForm from './RequestForm.jsx';
import Skills from './Skills.jsx';

export default function ProjectCard({ project, isOwner, onEdit, onDelete }) {
  return (
    <article className="card stack">
      <h3>{project.title} <span className={`badge ${project.status}`}>{project.status}</span></h3>
      <p className="muted">{project.category ?? 'Other'}</p>
      <p>{project.description}</p>
      <Skills skills={project.requiredSkills} matched={isOwner ? [] : project.match.matched} />
      {isOwner ? (
        <div className="row">
          <Link className="button" to={`/projects/${project._id}/matches`}>Find matches</Link>
          <Link className="button ghost" to={`/projects/${project._id}/workspace`}>Open workspace</Link>
          <button className="secondary" onClick={onEdit}>Edit</button>
          <button className="danger" onClick={onDelete}>Delete</button>
        </div>
      ) : (
        <>
          <p className="muted">
            By <Link to={`/developers/${project.owner._id}`}>{project.owner.name}</Link>
            {' · '}<strong>{project.match.percentage}% skill match</strong>
          </p>
          {project.match.missing.length > 0 && <p className="muted">Missing skills: {project.match.missing.join(', ')}</p>}
          {project.isMember && <Link className="button" to={`/projects/${project._id}/workspace`}>Open workspace</Link>}
          {!project.isMember && project.status === 'Open' && (
            <RequestForm receiverId={project.owner._id} projectId={project._id} label="Ask to join" />
          )}
        </>
      )}
    </article>
  );
}
