import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import MediaModal from '../components/MediaModal';

export default function MyRatings() {
  const [ratings, setRatings]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const fetchRatings = () => {
    setLoading(true);
    axios.get('/api/recommendations/my-ratings')
      .then(r => { setRatings(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchRatings(); }, []);

  const filtered = ratings.filter(r => {
    const rOk = filter === 'all'
      || (filter === 'loved'   && r.rating >= 4)
      || (filter === 'liked'   && r.rating === 3)
      || (filter === 'meh'     && r.rating <= 2);
    const tOk = typeFilter === 'all' || r.media_type === typeFilter;
    return rOk && tOk;
  });

  const avg      = ratings.length ? (ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1) : 0;
  const starEmoji = r => ['','😞','😐','🙂','😊','🤩'][r];

  const stats = [
    { icon: '🎬', label: 'Total Rated', val: ratings.length },
    { icon: '⭐', label: 'Avg Rating',  val: `${avg}/5` },
    { icon: '❤️', label: 'Loved',       val: ratings.filter(r => r.rating >= 4).length },
    { icon: '🎬', label: 'Movies',      val: ratings.filter(r => r.media_type === 'movie').length },
    { icon: '📺', label: 'Series',      val: ratings.filter(r => r.media_type === 'series').length },
  ];

  const typeTabs   = [
    { key: 'all',    label: 'All' },
    { key: 'movie',  label: '🎬 Movies' },
    { key: 'series', label: '📺 Series' },
  ];
  const ratingTabs = [
    { key: 'all',   label: 'All Ratings' },
    { key: 'loved', label: '❤️ Loved 4-5★' },
    { key: 'liked', label: '👍 Liked 3★' },
    { key: 'meh',   label: '👎 Meh 1-2★' },
  ];

  return (
    <div className="page">
      <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.2rem', letterSpacing: '3px', color: 'var(--gold)', marginBottom: '2rem' }}>
        ⭐ My Ratings
      </h1>

      {/* Stats */}
      {ratings.length > 0 && (
        <div className="stats-row">
          {stats.map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-val">{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      {ratings.length > 0 && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.4rem' }}>
          <div className="tabs" style={{ marginBottom: 0 }}>
            {typeTabs.map(t => (
              <button key={t.key} className={`tab ${typeFilter === t.key ? 'active' : ''}`} onClick={() => setTypeFilter(t.key)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="tabs" style={{ marginBottom: 0 }}>
            {ratingTabs.map(t => (
              <button key={t.key} className={`tab ${filter === t.key ? 'active' : ''}`} onClick={() => setFilter(t.key)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="spinner"><div className="spin" /></div>
      ) : ratings.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🎬</div>
          <div className="empty-title">No Ratings Yet</div>
          <p>Start rating movies and series!</p>
          <Link to="/browse" style={{ display: 'inline-block', marginTop: '1.2rem', background: 'var(--gold)', color: 'var(--bg)', padding: '0.65rem 1.8rem', borderRadius: 8, textDecoration: 'none', fontWeight: 700 }}>
            Browse Now
          </Link>
        </div>
      ) : (
        <div className="rated-list">
          {filtered.map(r => (
            <div
              key={r.id}
              className="rated-item"
              onClick={() => setSelected({
                id: r.tmdb_id, media_type: r.media_type,
                title: r.title, poster: r.poster_path,
                rating: 0, genre_ids: []
              })}
            >
              {r.poster_path
                ? <img src={r.poster_path} alt={r.title} className="rated-thumb" />
                : <div className="rated-ph">{r.media_type === 'series' ? '📺' : '🎬'}</div>
              }
              <div className="rated-info">
                <div className="rated-title">{r.title}</div>
                <div className="rated-sub">
                  {r.media_type === 'series' ? '📺 Series' : '🎬 Movie'} · {new Date(r.created_at).toLocaleDateString()}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: '1.35rem' }}>{starEmoji(r.rating)}</div>
                <div className="rated-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--dim)' }}>{r.rating}/5</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <MediaModal item={selected} onClose={() => { setSelected(null); fetchRatings(); }} />
      )}
    </div>
  );
}