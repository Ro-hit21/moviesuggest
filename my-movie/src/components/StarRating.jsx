import React, { useState } from 'react';

export function StarDisplay({ rating }) {
  const r = parseFloat(rating) || 0;
  return (
    <span className="star-display">
      {'★'.repeat(Math.round(r))}
      {'☆'.repeat(5 - Math.round(r))}
      <span style={{ marginLeft: '0.28rem', opacity: 0.65 }}>{r.toFixed(1)}</span>
    </span>
  );
}

export function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const labels = ['', 'Terrible', 'Bad', 'Okay', 'Good', 'Amazing!'];

  return (
    <div>
      <div className="star-row">
        {[1, 2, 3, 4, 5].map(i => (
          <button
            key={i}
            className="star-btn"
            style={{ color: i <= (hover || value) ? 'var(--gold)' : 'var(--dim)' }}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(i)}
          >★</button>
        ))}
      </div>
      {(hover || value) > 0 && (
        <p style={{ fontSize: '0.78rem', color: 'var(--dim)', marginTop: '0.28rem' }}>
          {labels[hover || value]}
        </p>
      )}
    </div>
  );
}