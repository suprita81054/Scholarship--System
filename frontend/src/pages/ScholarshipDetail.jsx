import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

export default function ScholarshipDetail() {
  const { id } = useParams();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/scholarships/${id}`)
      .then((r) => setS(r.data))
      .catch((ex) => setError(ex.response?.data?.message || 'Failed to load'));
  }, [id]);

  if (error) return <div className="alert error">{error}</div>;
  if (!s) return <p>Loading...</p>;

  const steps = (s.application_procedure || '').split(/\s*\d+\.\s*/).filter(Boolean);

  return (
    <div className="detail">
      <Link to="/scholarships">&larr; Back</Link>
      <h2>{s.title}</h2>
      <p className="muted">{s.provider}</p>
      {s.expired && <div className="alert error">This scholarship's deadline has passed.</div>}

      {s.eligibility && (
        <div className={`alert ${s.eligibility.eligible ? 'success' : 'error'}`}>
          <b>{s.eligibility.eligible ? 'You may be eligible for this scholarship.' : 'You do not meet all the criteria.'}</b>
          <ul>
            {s.eligibility.passed.map((t, i) => <li key={'p' + i}>✅ {t}</li>)}
            {s.eligibility.failed.map((t, i) => <li key={'f' + i}>❌ {t}</li>)}
          </ul>
        </div>
      )}
      {!s.eligibility && <p className="muted">Complete your profile to see whether you are eligible.</p>}

      <h4>Description</h4>
      <p>{s.description}</p>
      <h4>Benefits</h4>
      <p>{s.benefits}</p>
      <h4>Deadline</h4>
      <p>{s.deadline}</p>

      <h4>Eligibility criteria</h4>
      <ul>
        <li>Minimum marks: {Number(s.min_percentage) > 0 ? `${s.min_percentage}%` : 'No minimum'}</li>
        <li>Maximum family income: {s.max_income !== null ? `Rs. ${s.max_income}` : 'No limit'}</li>
        <li>Categories: {s.categories}</li>
        <li>Education levels: {s.education_levels}</li>
        <li>Courses: {s.courses}</li>
        <li>Year of study: {s.min_year} to {s.max_year}</li>
        <li>Gender: {s.gender}</li>
        <li>State: {s.state}</li>
        {Number(s.disability_only) === 1 && <li>Only for students with disabilities</li>}
      </ul>

      <h4>How to apply</h4>
      {steps.length > 1 ? <ol>{steps.map((t, i) => <li key={i}>{t}</li>)}</ol> : <p>{s.application_procedure}</p>}
      {s.apply_link && <a className="btn" href={s.apply_link} target="_blank" rel="noreferrer">Apply / Official website</a>}
    </div>
  );
}