import { useEffect, useState } from 'react';
import api from '../api';
import { CATEGORIES, LEVELS, COURSES, STATES } from '../constants';

const empty = {
  title: '', provider: '', description: '', benefits: '', deadline: '', application_procedure: '', apply_link: '',
  min_percentage: 0, max_income: '', categories: [], education_levels: [], courses: [],
  min_year: 1, max_year: 10, gender: 'All', state: 'All', disability_only: false
};

const toArr = (v) => (!v || v === 'All' ? [] : v.split(',').map((x) => x.trim()));

function CheckGroup({ label, options, value, onChange }) {
  const toggle = (o) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <div className="field full-row">
      <label>{label} <small>(none selected = All)</small></label>
      <div className="checks">
        {options.map((o) => (
          <label key={o} className="check">
            <input type="checkbox" checked={value.includes(o)} onChange={() => toggle(o)} /> {o}
          </label>
        ))}
      </div>
    </div>
  );
}

export default function Admin() {
  const [stats, setStats] = useState({});
  const [list, setList] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [a, b, c] = await Promise.all([
      api.get('/admin/stats'), api.get('/scholarships'), api.get('/admin/students')
    ]);
    setStats(a.data); setList(b.data); setStudents(c.data);
  };

  useEffect(() => { load().catch(() => setMsg('Failed to load data')); }, []);

  const set = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const edit = (s) => {
    setEditId(s.id);
    setForm({
      ...s,
      max_income: s.max_income ?? '',
      categories: toArr(s.categories),
      education_levels: toArr(s.education_levels),
      courses: toArr(s.courses),
      disability_only: !!s.disability_only
    });
    setShow(true);
    window.scrollTo(0, 0);
  };

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      ...form,
      categories: form.categories.join(',') || 'All',
      education_levels: form.education_levels.join(',') || 'All',
      courses: form.courses.join(',') || 'All'
    };
    try {
      if (editId) await api.put(`/scholarships/${editId}`, body);
      else await api.post('/scholarships', body);
      setMsg(editId ? 'Scholarship updated' : 'Scholarship added');
      setForm(empty); setEditId(null); setShow(false);
      load();
    } catch (ex) {
      setMsg(ex.response?.data?.message || 'Error saving scholarship');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this scholarship?')) return;
    await api.delete(`/scholarships/${id}`);
    load();
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {msg && <div className="alert info">{msg}</div>}

      <div className="stats">
        <div className="stat"><b>{stats.students ?? 0}</b><span>Students</span></div>
        <div className="stat"><b>{stats.profiles ?? 0}</b><span>Profiles completed</span></div>
        <div className="stat"><b>{stats.scholarships ?? 0}</b><span>Total scholarships</span></div>
        <div className="stat"><b>{stats.active ?? 0}</b><span>Open scholarships</span></div>
      </div>

      <button className="btn" onClick={() => { setShow(!show); setForm(empty); setEditId(null); }}>
        {show ? 'Close form' : '+ Add scholarship'}
      </button>

      {show && (
        <form className="admin-form" onSubmit={submit}>
          <h3>{editId ? 'Edit scholarship' : 'New scholarship'}</h3>
          <div className="grid">
            <div className="field"><label>Title *</label><input name="title" required value={form.title} onChange={set} /></div>
            <div className="field"><label>Provider *</label><input name="provider" required value={form.provider} onChange={set} /></div>
            <div className="field"><label>Deadline *</label><input type="date" name="deadline" required value={form.deadline} onChange={set} /></div>
            <div className="field"><label>Apply link</label><input name="apply_link" value={form.apply_link} onChange={set} /></div>
            <div className="field full-row"><label>Description</label><textarea name="description" rows="2" value={form.description} onChange={set} /></div>
            <div className="field full-row"><label>Benefits</label><textarea name="benefits" rows="2" value={form.benefits} onChange={set} /></div>
            <div className="field full-row"><label>Application procedure (write as: 1. step 2. step 3. step)</label><textarea name="application_procedure" rows="3" value={form.application_procedure} onChange={set} /></div>

            <div className="field"><label>Minimum percentage</label><input type="number" min="0" max="100" step="0.01" name="min_percentage" value={form.min_percentage} onChange={set} /></div>
            <div className="field"><label>Max family income (blank = no limit)</label><input type="number" min="0" name="max_income" value={form.max_income} onChange={set} /></div>
            <div className="field"><label>Min year of study</label><input type="number" min="1" max="10" name="min_year" value={form.min_year} onChange={set} /></div>
            <div className="field"><label>Max year of study</label><input type="number" min="1" max="10" name="max_year" value={form.max_year} onChange={set} /></div>
            <div className="field">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={set}>
                <option>All</option><option>Male</option><option>Female</option>
              </select>
            </div>
            <div className="field">
              <label>State</label>
              <select name="state" value={form.state} onChange={set}>
                <option>All</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <CheckGroup label="Eligible categories" options={CATEGORIES} value={form.categories} onChange={(v) => setForm({ ...form, categories: v })} />
            <CheckGroup label="Education levels" options={LEVELS} value={form.education_levels} onChange={(v) => setForm({ ...form, education_levels: v })} />
            <CheckGroup label="Courses" options={COURSES} value={form.courses} onChange={(v) => setForm({ ...form, courses: v })} />

            <div className="field">
              <label className="check"><input type="checkbox" name="disability_only" checked={form.disability_only} onChange={set} /> Only for students with disability</label>
            </div>
          </div>
          <button className="btn">{editId ? 'Update' : 'Save'}</button>
        </form>
      )}

      <h3>Manage scholarships</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Title</th><th>Provider</th><th>Deadline</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.title}</td>
                <td>{s.provider}</td>
                <td>{s.deadline} {s.expired && <span className="badge red">Expired</span>}</td>
                <td>
                  <button className="btn small" onClick={() => edit(s)}>Edit</button>{' '}
                  <button className="btn small danger" onClick={() => remove(s.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Registered students</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Level</th><th>Course</th><th>Category</th><th>%</th><th>Income</th></tr></thead>
          <tbody>
            {students.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td>
                <td>{u.education_level || '-'}</td><td>{u.course || '-'}</td>
                <td>{u.category || '-'}</td><td>{u.percentage ?? '-'}</td><td>{u.family_income ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}