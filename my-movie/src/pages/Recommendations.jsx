import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MediaCard from '../components/MediaCard';
import MediaModal from '../components/MediaModal';

export default function Recommendations() {
  const { user }              = useAuth();
  const [type, setType]       = useState('movie');
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchRecs = (t) => {
    setLoading(true);
    axios.get(`/api/recommendations?type=${t}`)
      .then(r => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchRecs(type); }, [type]);

  const methodLabel = { hybrid: '🔀 Hybrid AI', trending: '🔥 Trending' };

  return (
    <div className="page">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.4rem', letterSpacing: '4px', color: 'var(--gold)', marginBottom: '0.45rem' }}>
          ✨ For You, {user?.username}
        </h1>
        {data && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
            <span style={{ background: 'rgba(240,192,64,0.1)', border: '1px solid rgba(240,192,64,0.25)', color: 'var(--gold)', padding: '0.22rem 0.7rem', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
              {methodLabel[data.method] || 'AI Powered'}
            </span>
            <p style={{ color: 'var(--dim)', fontSize: '0.85rem' }}>{data.message}</p>
          </div>
        )}
      </div>

      {/* Type toggle */}
      <div style={{ marginBottom: '2rem' }}>
        <div className="type-tabs">
          <button className={`type-tab ${type === 'movie'  ? 'active' : ''}`} onClick={() => setType('movie')}>🎬 Movies</button>
          <button className={`type-tab ${type === 'series' ? 'active' : ''}`} onClick={() => setType('series')}>📺 Series</button>
        </div>
      </div>

      {/* Tip banner */}
      {data?.method === 'trending' && (
        <div style={{ background: 'rgba(240,192,64,0.06)', border: '1px solid rgba(240,192,64,0.18)', borderRadius: 12, padding: '0.95rem 1.4rem', marginBottom: '2rem', display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
          <span style={{ fontSize: '1.4rem' }}>💡</span>
          <p style={{ color: 'var(--dim)', fontSize: '0.85rem' }}>
            Rate some {type === 'movie' ? 'movies' : 'series'} in{' '}
            <Link to="/browse" style={{ color: 'var(--gold)' }}>Browse</Link>{' '}
            to unlock personalised AI recommendations!
          </p>
        </div>
      )}

      {loading ? (
        <div className="spinner"><div className="spin" /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(158px, 1fr))', gap: '1rem' }}>
          {data?.items?.map(item => (
            <MediaCard
              key={`${item.media_type || type}-${item.id}`}
              item={{ ...item, media_type: item.media_type || type }}
              onClick={setSelected}
            />
          ))}
        </div>
      )}

      {selected && (
        <MediaModal item={selected} onClose={() => { setSelected(null); fetchRecs(type); }} />
      )}
    </div>
  );
}