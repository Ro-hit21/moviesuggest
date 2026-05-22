import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location         = useLocation();
  const navigate         = useNavigate();
  const [q, setQ]        = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/browse?search=${encodeURIComponent(q.trim())}`);
  };

  const cls = (path) => `nav-link${location.pathname === path ? ' active' : ''}`;

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">CineMatch</Link>

      <form className="nav-search" onSubmit={handleSearch}>
        <span style={{ color: 'var(--dim)', fontSize: '0.9rem' }}>🔍</span>
        <input
          placeholder="Search movies & series..."
          value={q}
          onChange={e => setQ(e.target.value)}
        />
      </form>

      <div className="nav-right">
        <Link to="/browse" className={cls('/browse')}>Browse</Link>
        {user && (
          <>
            <Link to="/recommendations" className={cls('/recommendations')}>✨ For You</Link>
            <Link to="/my-ratings"      className={cls('/my-ratings')}>My Ratings</Link>
          </>
        )}
        {user ? (
          <div className="nav-user">
            <span className="nav-avatar">{user.avatar}</span>
            <span className="nav-username">{user.username}</span>
            <button className="btn-logout" onClick={logout}>Logout</button>
          </div>
        ) : (
          <>
            <Link to="/login"    className={cls('/login')}>Login</Link>
            <Link to="/register" className="nav-link signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}