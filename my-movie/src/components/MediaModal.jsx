import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { StarPicker } from './StarRating';
import { useAuth } from '../context/AuthContext';

export default function MediaModal({ item, onClose }) {
  const { user } = useAuth();
  const [details, setDetails]                   = useState(null);
  const [myRating, setMyRating]                 = useState(null);
  const [inWatchlist, setInWatchlist]           = useState(false);
  const [saving, setSaving]                     = useState(false);
  const [saved, setSaved]                       = useState(false);
  const [loadingDetails, setLoadingDetails]     = useState(true);
  const [showTrailer, setShowTrailer]           = useState(false);
  const [providers, setProviders]               = useState([]);
  const [providersLink, setProvidersLink]       = useState(null);
  const [loadingProviders, setLoadingProviders] = useState(true);

  var type = item.media_type === 'series' ? 'series' : 'movie';

  useEffect(function() {
    setLoadingDetails(true);
    setLoadingProviders(true);
    setDetails(null);
    setMyRating(null);
    setInWatchlist(false);
    setShowTrailer(false);
    setProviders([]);
    setProvidersLink(null);

    axios.get('/api/browse/details/' + type + '/' + item.id)
      .then(function(r) { setDetails(r.data); setLoadingDetails(false); })
      .catch(function() { setDetails(item); setLoadingDetails(false); });

    axios.get('/api/browse/providers/' + type + '/' + item.id)
      .then(function(r) {
        var d2 = r.data;
        setProviders(Array.isArray(d2.providers) ? d2.providers : []);
        setProvidersLink(d2.link || null);
        setLoadingProviders(false);
      })
      .catch(function() { setLoadingProviders(false); });

    if (user) {
      axios.get('/api/browse/my-rating/' + type + '/' + item.id)
        .then(function(r) { setMyRating(r.data.rating); })
        .catch(function() {});

      axios.get('/api/browse/watchlist')
        .then(function(r) {
          var list  = Array.isArray(r.data) ? r.data : [];
          var found = list.find(function(w) { return w.tmdb_id === item.id && w.media_type === type; });
          setInWatchlist(!!found);
        })
        .catch(function() {});
    }
  }, [item.id, type, user]);

  function handleRate(rating) {
    if (!user) return;
    setSaving(true);
    axios.post('/api/browse/rate', {
      tmdb_id:     item.id,
      media_type:  type,
      rating:      rating,
      title:       item.title,
      poster_path: item.poster,
      genre_ids:   item.genre_ids || [],
    })
      .then(function() {
        setMyRating(rating);
        setSaved(true);
        setSaving(false);
        setTimeout(function() { setSaved(false); }, 2000);
      })
      .catch(function() { setSaving(false); });
  }

  function handleWatchlist() {
    if (!user) return;
    axios.post('/api/browse/watchlist', {
      tmdb_id:     item.id,
      media_type:  type,
      title:       item.title,
      poster_path: item.poster,
    })
      .then(function(res) { setInWatchlist(res.data.added); })
      .catch(function() {});
  }

  function getProviderLabel(t) {
    if (t === 'stream') return 'Stream';
    if (t === 'rent')   return 'Rent';
    if (t === 'buy')    return 'Buy';
    return '';
  }

  function getProviderColor(t) {
    if (t === 'stream') return '#2ecc71';
    if (t === 'rent')   return '#f0c040';
    if (t === 'buy')    return '#4a9eff';
    return '#7a7a9a';
  }

  var d           = details || item;
  var year        = d.release_date ? d.release_date.split('-')[0] : '';
  var tmdbRating  = parseFloat(d.rating || 0).toFixed(1);
  var genreList   = Array.isArray(d.genres) ? d.genres : [];
  var castList    = Array.isArray(d.cast)   ? d.cast   : [];
  var trailerKey  = d.trailer || null;
  var titleEnc    = encodeURIComponent((d.title || '') + ' official trailer');
  var titleSearch = encodeURIComponent(d.title || '');

  return (
    <div className="overlay" onClick={function(e) { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">

        {showTrailer && trailerKey ? (
          <div style={{ position: 'relative', width: '100%', paddingTop: '42%', background: '#000', borderRadius: '16px 16px 0 0', overflow: 'hidden' }}>
            <iframe src={'https://www.youtube.com/embed/' + trailerKey + '?autoplay=1&rel=0&modestbranding=1'} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }} allow="autoplay; encrypted-media; fullscreen" allowFullScreen={true} title="Trailer" />
            <button onClick={function() { setShowTrailer(false); }} style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: 6, padding: '0.3rem 0.7rem', cursor: 'pointer', fontSize: '0.8rem', zIndex: 10 }}>Close</button>
          </div>
        ) : (
          d.backdrop ? <img src={d.backdrop} alt="" className="modal-backdrop" /> : <div className="modal-backdrop-ph">{type === 'series' ? '📺' : '🎬'}</div>
        )}

        <div className="modal-body">

          <div className="modal-top">
            <div className="modal-poster-wrap">
              {d.poster ? <img src={d.poster} alt={d.title} /> : <div className="ph">{type === 'series' ? '📺' : '🎬'}</div>}
            </div>

            <div className="modal-meta">
              <h2 className="modal-title">{d.title}</h2>
              {d.tagline ? <p className="modal-tagline">{d.tagline}</p> : null}
              <div className="badges">
                <span className="badge gold">{'★ ' + tmdbRating + ' / 10'}</span>
                {year       ? <span className="badge">{year}</span>                     : null}
                {d.runtime  ? <span className="badge">{d.runtime + ' min'}</span>       : null}
                {d.seasons  ? <span className="badge">{d.seasons + ' Seasons'}</span>   : null}
                {d.episodes ? <span className="badge">{d.episodes + ' Episodes'}</span> : null}
                <span className="badge">{type === 'series' ? '📺 Series' : '🎬 Movie'}</span>
                {genreList.slice(0, 3).map(function(g) { return <span key={g} className="badge">{g}</span>; })}
              </div>
            </div>
          </div>

          {d.overview ? <p className="modal-overview">{d.overview}</p> : null}

          {loadingDetails === false && castList.length > 0 ? (
            <div style={{ marginBottom: '1.4rem' }}>
              <p className="label-sm" style={{ marginBottom: '0.7rem' }}>Cast</p>
              <div className="modal-cast">
                {castList.map(function(c) {
                  var ckey = c.name || Math.random().toString();
                  return (
                    <div key={ckey} className="cast-card">
                      {c.photo ? <img src={c.photo} alt={c.name} className="cast-photo" /> : <div className="cast-ph">👤</div>}
                      <div className="cast-name">{c.name}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* WHERE TO WATCH */}
          <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12 }}>
            <p className="label-sm" style={{ marginBottom: '0.85rem' }}>
              {'Where to Watch'}
              {loadingProviders ? <span style={{ fontSize: '0.65rem', color: 'var(--dim)', fontWeight: 400, textTransform: 'none', letterSpacing: 0, marginLeft: '0.5rem' }}>Loading...</span> : null}
            </p>

            {loadingProviders === false && providers.length === 0 ? (
              <p style={{ color: 'var(--dim)', fontSize: '0.82rem' }}>
                {'Not available on streaming platforms in your region yet. '}
                <a href={'https://www.justwatch.com/in/search?q=' + titleSearch} target="_blank" rel="noreferrer" style={{ color: 'var(--gold)' }}>Check JustWatch</a>
              </p>
            ) : null}

            {providers.length > 0 ? (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '0.85rem' }}>
                  {providers.map(function(p) {
                    var pkey   = String(p.id || p.name);
                    var pcolor = getProviderColor(p.type);
                    var plabel = getProviderLabel(p.type);
                    var phref  = providersLink || ('https://www.justwatch.com/in/search?q=' + titleSearch);
                    return (
                      <a key={pkey} href={phref} target="_blank" rel="noreferrer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', textDecoration: 'none', transition: 'transform 0.2s' }} onMouseEnter={function(e) { e.currentTarget.style.transform = 'translateY(-3px)'; }} onMouseLeave={function(e) { e.currentTarget.style.transform = 'translateY(0)'; }} title={p.name}>
                        <div style={{ position: 'relative' }}>
                          <img src={p.logo} alt={p.name} style={{ width: 48, height: 48, borderRadius: 10, border: '2px solid rgba(255,255,255,0.1)', objectFit: 'cover' }} onError={function(e) { e.target.style.display = 'none'; }} />
                          <span style={{ position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)', background: pcolor, color: '#000', fontSize: '0.52rem', fontWeight: 800, padding: '0.08rem 0.35rem', borderRadius: 3, whiteSpace: 'nowrap' }}>{plabel}</span>
                        </div>
                        <span style={{ fontSize: '0.65rem', color: 'var(--dim)', textAlign: 'center', maxWidth: 56, lineHeight: 1.2, marginTop: 4 }}>{p.name}</span>
                      </a>
                    );
                  })}
                </div>
                {providersLink ? (
                  <a href={providersLink} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--gold)', textDecoration: 'none' }}>
                    {'View all options on TMDB ↗'}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* TRAILER BUTTONS */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.4rem' }}>
            {trailerKey ? (
              <button onClick={function() { setShowTrailer(true); }} style={{ background: 'linear-gradient(135deg, #ff0000, #cc0000)', color: '#fff', border: 'none', borderRadius: 8, padding: '0.6rem 1.3rem', cursor: 'pointer', fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }} onMouseEnter={function(e) { e.currentTarget.style.opacity = '0.85'; }} onMouseLeave={function(e) { e.currentTarget.style.opacity = '1'; }}>
                {'▶ Play Trailer'}
              </button>
            ) : null}
            <a href={'https://www.youtube.com/results?search_query=' + titleEnc} target="_blank" rel="noreferrer" className="btn btn-outline">
              {'Search on YouTube'}
            </a>
          </div>

          {/* ACTIONS */}
          <div className="modal-actions">
            {user ? (
              <React.Fragment>
                <div>
                  <p className="label-sm">{myRating ? 'Your Rating: ' + myRating + '/5' : 'Rate This'}</p>
                  {saved ? <p className="msg-success" style={{ padding: '0.35rem 0.7rem', marginBottom: '0.45rem' }}>Rating Saved!</p> : null}
                  <StarPicker value={myRating || 0} onChange={handleRate} />
                  {saving ? <p style={{ fontSize: '0.75rem', color: 'var(--dim)', marginTop: '0.28rem' }}>Saving...</p> : null}
                </div>
                <button className="btn btn-outline" onClick={handleWatchlist}>{inWatchlist ? 'In Watchlist' : '+ Watchlist'}</button>
              </React.Fragment>
            ) : (
              <p style={{ color: 'var(--dim)', fontSize: '0.85rem' }}>
                <a href="/login" style={{ color: 'var(--gold)' }}>{'Sign in'}</a>
                {' to rate and save.'}
              </p>
            )}
            <button className="btn-close-modal" onClick={onClose} style={{ marginLeft: 'auto' }}>Close</button>
          </div>

        </div>
      </div>
    </div>
  );
}
