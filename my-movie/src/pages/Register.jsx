import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { register }          = useAuth();
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password.length < 6) return setError('Password must be 6+ characters');
    setLoading(true);
    try   { await register(form.username, form.email, form.password); navigate('/browse'); }
    catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    setLoading(false);
  };

  const fields = [
    { key: 'username', label: 'Username', type: 'text',     placeholder: 'your_username' },
    { key: 'email',    label: 'Email',    type: 'email',    placeholder: 'you@example.com' },
    { key: 'password', label: 'Password', type: 'password', placeholder: 'Min. 6 characters' },
  ];

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">CineMatch</div>
        <p className="auth-sub">Create your free account</p>

        {error && <div className="msg-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {fields.map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input
                className="form-input"
                type={f.type}
                placeholder={f.placeholder}
                value={form[f.key]}
                onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                required
              />
            </div>
          ))}
          <button className="btn-full" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">Have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}