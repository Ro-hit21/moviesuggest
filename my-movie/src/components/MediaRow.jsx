import React from 'react';
import MediaCard from './MediaCard';

function SkeletonCard() {
  return (
    <div style={{ flexShrink: 0, width: 158 }}>
      <div
        className="skeleton"
        style={{ width: '100%', aspectRatio: '2/3', borderRadius: 10, marginBottom: 8 }}
      />
      <div
        className="skeleton"
        style={{ height: 12, width: '80%', borderRadius: 4, marginBottom: 6 }}
      />
      <div
        className="skeleton"
        style={{ height: 10, width: '50%', borderRadius: 4 }}
      />
    </div>
  );
}

export default function MediaRow({ title, emoji, items, onCardClick, loading }) {
  return (
    <div className="section">
      <div className="section-header">
        <div className="section-title">
          {emoji} <span>{title}</span>
        </div>
        {loading === false && items && items.length > 0 && (
          <span className="section-count">{items.length} titles</span>
        )}
      </div>

      <div className="media-row">
        {loading
          ? [...Array(8)].map((_, i) => <SkeletonCard key={i} />)
          : items && items.map((item) => (
              <MediaCard
                key={item.media_type + '-' + item.id}
                item={item}
                onClick={onCardClick}
              />
            ))
        }
      </div>
    </div>
  );
}