import { useEffect, useState } from 'react';
import api from '../api';
import { CATEGORIES, LEVELS, COURSES, STATES, GENDERS } from '../constants';

const initial = {
  phone: '', dob: '', gender: '', state: '', category: '', education_level: '',
  course: '', year_of_study: '', percentage: '', family_income: '', disability: false
};

const Select = ({ label, name, value, onChange, options }) => (
  <div className="field">
    <label>{label}</label>
    <select name={name} value={value} onChange={onChange} required>
      <option value="">-- Select --</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

export default function Profile() {
  const [form, setForm] = useState(initial);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/profile').then((r) => {
      if (r.data) setForm({ ...initial, ...r.data, phone: r.data.phone || '', dob: r.data.dob || '', disability: !!r.data.disability });
    }).catch(() => {});
  }, []);

  const set = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      await api.put('/profile', form);
      setMsg('Profile saved! Open "Recommended" to see scholarships that match you.');
      window.scrollTo(0, 0);
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Could not save profile');
    }
  };

  return (
    <div className="form-box wide">
      <h2>My Profile</h2>
      {msg && <div className="alert success">{msg}</div>}
      {err && <div className="alert error">{err}</div>}
      <form onSubmit={submit}>
        <h4>Personal details</h4>
        <div className="grid">
          <div className="field"><label>Phone</label><input name="phone" value={form.phone} onChange={set} maxLength={15} /></div>
          <div className="field"><label>Date of birth</label><input type="date" name="dob" value={form.dob} onChange={set} /></div>
          <Select label="Gender" name="gender" value={form.gender} onChange={set} options={GENDERS} />
          <Select label="State" name="state" value={form.state} onChange={set} options={STATES} />
          <Select label="Category" name="category" value={form.category} onChange={set} options={CATEGORIES} />
        </div>

        <h4>Academic details</h4>
        <div className="grid">
          <Select label="Education level" name="education_level" value={form.education_level} onChange={set} options={LEVELS} />
          <Select label="Course / Stream" name="course" value={form.course} onChange={set} options={COURSES} />
          <div className="field">
            <label>Year of study</label>
            <input type="number" name="year_of_study" min="1" max="10" required value={form.year_of_study} onChange={set} />
          </div>
          <div className="field">
            <label>Last exam percentage (%)</label>
            <input type="number" name="percentage" min="0" max="100" step="0.01" required value={form.percentage} onChange={set} />
          </div>
        </div>

        <h4>Financial details</h4>
        <div className="grid">
          <div className="field">
            <label>Annual family income (Rs.)</label>
            <input type="number" name="family_income" min="0" required value={form.family_income} onChange={set} />
          </div>
          <div className="field">
            <label className="check">
              <input type="checkbox" name="disability" checked={form.disability} onChange={set} /> Student with disability
            </label>
          </div>
        </div>

        <button className="btn">Save profile</button>
      </form>
    </div>
  );
}