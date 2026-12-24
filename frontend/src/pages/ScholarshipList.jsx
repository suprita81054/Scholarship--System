import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import ScholarshipCard from '../components/ScholarshipCard.jsx';

export default function ScholarshipList({ mode }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [needProfile, setNeedProfile] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setNeedProfile(false);
    setError('');
    const url = mode === 'recommended' ? '/scholarships/recommended' : '/scholarships';
    api.get(url)
      .then((r) => {
        if (mode === 'recommended') {
          if (!r.data.profileComplete) setNeedProfile(true);
          setItems(r.data.scholarships);
        } else {
          setItems(r.data);
        }
      })
      .catch((ex) => setError(ex.response?.data?.message || 'Failed to load scholarships'))
      .finally(() => setLoading(false));
  }, [mode]);

  const q = search.toLowerCase();
  const shown = items.filter((s) => `${s.title} ${s.provider} ${s.description}`.toLowerCase().includes(q));

  return (
    <div>
      <h2>{mode === 'recommended' ? 'Scholarships Recommended For You' : 'All Scholarships'}</h2>
      <input className="search" placeholder="Search by name, provider..." value={search} onChange={(e) => setSearch(e.target.value)} />
      {error && <div className="alert error">{error}</div>}
      {loading && <p>Loading...</p>}
      {needProfile && (
        <div className="alert info">
          Please <Link to="/profile">complete your profile</Link> to get scholarship recommendations.
        </div>
      )}
      {!loading && !needProfile && shown.length === 0 && <p>No scholarships found.</p>}
      <div className="cards">
        {shown.map((s) => <ScholarshipCard key={s.id} s={s} />)}
      </div>
    </div>
  );
}