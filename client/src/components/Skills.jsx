export default function Skills({ skills, matched = [] }) {
  if (!skills.length) return <p className="muted">No skills added yet</p>;
  const highlighted = new Set(matched.map((skill) => skill.toLowerCase()));
  return (
    <ul className="tags">
      {skills.map((skill) => (
        <li key={skill} className={highlighted.has(skill.toLowerCase()) ? 'tag matched' : 'tag'}>
          {skill}
        </li>
      ))}
    </ul>
  );
}
