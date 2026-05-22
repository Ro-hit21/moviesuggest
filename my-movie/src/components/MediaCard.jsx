import React from 'react';

export default function MediaCard({ item, onClick }) {
  const rating = parseFloat(item.rating) || 0;
  const year   = item.release_date?.split('-')[0] || '';

  return (
    <div className="media-card" onClick={() => onClick(item)}>
      <div className="media-type-badge">
        {item.media_type === 'series' ? 'Series' : 'Movie'}
      </div>

      {item.poster
        ? <img src={item.poster} alt={item.title} className="media-poster" loading="lazy" />
        : <div className="media-poster-ph">{item.media_type === 'series' ? '📺' : '🎬'}</div>
      }

      <div className="media-info">
        <div className="media-title">{item.title}</div>
        <div className="media-meta">{year}</div>
        <div className="media-rating">
          ★ {rating.toFixed(1)}
          <span style={{ color: 'var(--dim)', marginLeft: '0.18rem' }}>/10</span>
        </div>
      </div>
    </div>
  );
}