import { Link } from 'react-router-dom';

export default function ScholarshipCard({ s }) {
  return (
    <div className="card">
      <div className="badges">
        {s.expired && <span className="badge red">Expired</span>}
        {!s.expired && s.eligible === true && <span className="badge green">You may be eligible</span>}
        {s.eligible === false && <span className="badge grey">Not eligible</span>}
      </div>
      <h3>{s.title}</h3>
      <p className="muted">{s.provider}</p>
      <p>{s.benefits}</p>
      <p><b>Deadline:</b> {s.deadline}</p>
      <Link className="btn" to={`/scholarships/${s.id}`}>View details</Link>
    </div>
  );
}