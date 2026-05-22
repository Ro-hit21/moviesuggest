import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import MediaRow from '../components/MediaRow';
import MediaCard from '../components/MediaCard';
import MediaModal from '../components/MediaModal';

export default function Browse() {
  const [searchParams]  = useSearchParams();
  const [genres, setGenres]           = useState([]);
  const [type, setType]               = useState('movie');
  const [activeGenre, setActiveGenre] = useState(null);
  const [sections, setSections]       = useState({ popular: [], topRated: [], recentlyAdded: [] });
  const [loading, setLoading]         = useState(false);
  const [selected, setSelected]       = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching]         = useState(false);

  const searchQuery = searchParams.get('search');

  useEffect(() => {
    axios.get('/api/browse/genres')
      .then((r) => {
        const data = r.data;
        if (Array.isArray(data)) setGenres(data);
        else setGenres([]);
      })
      .catch(() => setGenres([]));
  }, []);

  useEffect(() => {
    if (!searchQuery) { setSearchResults([]); setSearching(false); return; }
    setSearching(true);
    axios.get('/api/browse/search?q=' + encodeURIComponent(searchQuery) + '&type=multi')
      .then((r) => {
        const data = r.data;
        setSearchResults(Array.isArray(data) ? data : []);
        setSearching(false);
      })
      .catch(() => { setSearchResults([]); setSearching(false); });
  }, [searchQuery]);

  const fetchContent = useCallback(async (genre, mediaType) => {
    if (!genre) return;
    setLoading(true);
    setSections({ popular: [], topRated: [], recentlyAdded: [] });
    try {
      const endpoint = mediaType === 'movie'
        ? '/api/browse/movies/' + genre
        : '/api/browse/series/' + genre;
      const { data } = await axios.get(endpoint);
      setSections({
        popular:       Array.isArray(data.popular)       ? data.popular       : [],
        topRated:      Array.isArray(data.topRated)      ? data.topRated      : [],
        recentlyAdded: Array.isArray(data.recentlyAdded) ? data.recentlyAdded : [],
      });
    } catch (err) {
      console.error(err);
      setSections({ popular: [], topRated: [], recentlyAdded: [] });
    }
    setLoading(false);
  }, []);

  const handleGenreClick = (key) => {
    setActiveGenre(key);
    fetchContent(key, type);
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    if (activeGenre) fetchContent(activeGenre, newType);
  };

  const activeGenreData = Array.isArray(genres)
    ? genres.find((g) => g.key === activeGenre)
    : null;

  if (searchQuery) {
    return (
      <div className="page">
        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.75rem', letterSpacing: '2px', marginBottom: '1.4rem' }}>
          {'Search: '}
          <span style={{ color: 'var(--gold)' }}>{searchQuery}</span>
        </h2>

        {searching ? (
          <div className="spinner"><div className="spin" /></div>
        ) : searchResults.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No Results</div>
            <p>Try a different keyword</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(158px, 1fr))', gap: '1rem' }}>
            {searchResults.map((item) => (
              <MediaCard
                key={(item.media_type || 'item') + '-' + item.id}
                item={item}
                onClick={setSelected}
              />
            ))}
          </div>
        )}

        {selected && <MediaModal item={selected} onClose={() => setSelected(null)} />}
      </div>
    );
  }

  return (
    <div className="page">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.4rem', letterSpacing: '4px', color: 'var(--gold)', marginBottom: '0.22rem' }}>
          Browse
        </h1>
        <p style={{ color: 'var(--dim)', fontSize: '0.88rem' }}>
          Pick a type and genre — see Most Popular, Top Rated, and Recently Added
        </p>
      </div>

      {/* Step 1 */}
      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--dim)', marginBottom: '0.7rem' }}>
          Step 1 — What are you looking for?
        </p>
        <div className="type-tabs">
          <button
            className={'type-tab' + (type === 'movie' ? ' active' : '')}
            onClick={() => handleTypeChange('movie')}
          >
            Movies
          </button>
          <button
            className={'type-tab' + (type === 'series' ? ' active' : '')}
            onClick={() => handleTypeChange('series')}
          >
            Series
          </button>
        </div>
      </div>

      {/* Step 2 */}
      <div style={{ marginBottom: '2.5rem' }}>
        <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--dim)', marginBottom: '0.7rem' }}>
          Step 2 — Choose a Genre
        </p>
        <div className="genre-grid">
          {genres.map((g) => (
            <div
              key={g.key}
              className={'genre-card' + (activeGenre === g.key ? ' active' : '')}
              onClick={() => handleGenreClick(g.key)}
            >
              <span className="genre-emoji">{g.emoji}</span>
              <span className="genre-label">{g.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {!activeGenre && (
        <div className="empty">
          <div className="empty-icon">👆</div>
          <div className="empty-title">Pick a Genre Above</div>
          <p>{'Select a genre to load ' + (type === 'movie' ? 'movies' : 'series')}</p>
        </div>
      )}

      {/* Results */}
      {activeGenre && (
        <div>
          <div style={{ marginBottom: '2rem', padding: '1rem 1.4rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>
              {activeGenreData ? activeGenreData.emoji : ''}
            </span>
            <div>
              <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.35rem', letterSpacing: '2px', color: 'var(--gold)' }}>
                {activeGenreData ? activeGenreData.label : ''} {type === 'movie' ? 'Movies' : 'Series'}
              </p>
              <p style={{ color: 'var(--dim)', fontSize: '0.8rem' }}>
                3 sections — Most Popular, Top Rated, Recently Added
              </p>
            </div>
          </div>

          <MediaRow
            emoji="🔥"
            title="Most Popular"
            items={sections.popular}
            onCardClick={setSelected}
            loading={loading}
          />
          <MediaRow
            emoji="⭐"
            title="Top Rated"
            items={sections.topRated}
            onCardClick={setSelected}
            loading={loading}
          />
          <MediaRow
            emoji="🆕"
            title="Recently Added"
            items={sections.recentlyAdded}
            onCardClick={setSelected}
            loading={loading}
          />
        </div>
      )}

      {selected && <MediaModal item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}