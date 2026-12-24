import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', adminCode: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/register', form);
      alert('Registration successful! Please login.');
      navigate('/login');
    } catch (ex) {
      setError(ex.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="form-box">
      <h2>Register</h2>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Full name</label>
          <input name="name" required value={form.name} onChange={set} />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" name="email" required value={form.email} onChange={set} />
        </div>
        <div className="field">
          <label>Password (min 6 characters)</label>
          <input type="password" name="password" required minLength={6} value={form.password} onChange={set} />
        </div>
        <div className="field">
          <label>Register as</label>
          <select name="role" value={form.role} onChange={set}>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {form.role === 'admin' && (
          <div className="field">
            <label>Admin secret code</label>
            <input name="adminCode" value={form.adminCode} onChange={set} placeholder="Value of ADMIN_CODE in backend/.env" />
          </div>
        )}
        <button className="btn full">Register</button>
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}