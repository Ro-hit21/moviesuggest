import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import MediaModal from '../components/MediaModal';
import { ParticleField, FilmReel3D, FloatingGenres, SpotlightCursor, FilmStrip } from '../components/CinematicEffects';

export default function Home() {
  const { user } = useAuth();
  const [trending, setTrending] = useState([]);
  const [selected, setSelected] = useState(null);
  const [heroVisible, setHeroVisible] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef(null);

  useEffect(function() {
    var t = setTimeout(function() { setHeroVisible(true); }, 100);
    axios.get('/api/browse/trending')
      .then(function(r) {
        var data = r.data;
        if (Array.isArray(data)) setTrending(data);
        else if (data && Array.isArray(data.results)) setTrending(data.results);
        else setTrending([]);
      })
      .catch(function() { setTrending([]); });
    return function() { clearTimeout(t); };
  }, []);

  useEffect(function() {
    var el = statsRef.current; if (!el) return;
    var obs = new IntersectionObserver(function(entries) { if (entries[0].isIntersecting) setStatsVisible(true); }, { threshold: 0.3 });
    obs.observe(el);
    return function() { obs.disconnect(); };
  }, []);

  var steps = [
    { icon: '1️⃣', title: 'Pick Movies or Series', desc: 'Choose what you are in the mood for.' },
    { icon: '2️⃣', title: 'Select a Genre', desc: 'Action, Horror, Sci-Fi, Comedy and more.' },
    { icon: '3️⃣', title: 'See 3 Sections', desc: 'Most Popular, Top Rated, Recently Added.' },
    { icon: '4️⃣', title: 'Rate and Get Picks', desc: 'Rate what you watch — AI personalises your feed.' },
  ];

  return (
    <div style={{ position: 'relative' }}>
      <ParticleField />
      <SpotlightCursor />
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1, backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.015) 2px, rgba(0,0,0,0.015) 4px)' }} />

      {/* HERO */}
      <div style={{ position: 'relative', minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', zIndex: 2 }}>
        <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(240,192,64,0.06) 0%, transparent 70%)', animation: 'orbFloat 8s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,80,255,0.05) 0%, transparent 70%)', animation: 'orbFloat 10s 2s ease-in-out infinite reverse', pointerEvents: 'none' }} />
        <FloatingGenres />

        <div style={{ position: 'absolute', top: '10%', left: '2rem', opacity: 0.3, animation: 'fadeSlideIn 1s 0.5s both' }}>
          <FilmStrip vertical={true} />
        </div>
        <div style={{ position: 'absolute', top: '10%', right: '2rem', opacity: 0.3, animation: 'fadeSlideIn 1s 0.5s both' }}>
          <FilmStrip vertical={true} />
        </div>

        <div style={{ textAlign: 'center', padding: '3rem 2rem', maxWidth: 900, position: 'relative', zIndex: 3 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem', opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(-40px)', transition: 'all 1s ease' }}>
            <FilmReel3D size={180} />
          </div>

          <div style={{ opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.8s 0.2s ease', marginBottom: '1.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(240,192,64,0.08)', border: '1px solid rgba(240,192,64,0.25)', color: 'var(--gold)', padding: '0.4rem 1.2rem', borderRadius: '30px', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '3px' }}>
              <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', animation: 'pulse 2s infinite' }} />
              AI-Powered Recommendations
            </div>
          </div>

          <div style={{ opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(30px)', transition: 'all 0.9s 0.3s ease', marginBottom: '1.2rem' }}>
            <h1 className="home-title">CineMatch</h1>
          </div>

          <div style={{ opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.8s 0.5s ease', marginBottom: '2.5rem' }}>
            <p className="home-sub">Pick a genre. Choose Movies or Series. Get the best — most popular, top rated, and freshly added.</p>
          </div>

          <div style={{ opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.8s 0.7s ease', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3rem' }}>
            {user ? (
              <React.Fragment>
                <Link to="/browse" className="cta-primary">Browse Now</Link>
                <Link to="/recommendations" className="cta-secondary">My Picks</Link>
              </React.Fragment>
            ) : (
              <React.Fragment>
                <Link to="/register" className="cta-primary">Get Started Free</Link>
                <Link to="/browse" className="cta-secondary">Browse Now</Link>
              </React.Fragment>
            )}
          </div>

          <div style={{ opacity: heroVisible ? 1 : 0, transition: 'opacity 1s 0.9s ease', display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
            <FilmStrip vertical={false} />
          </div>

          {trending.length > 0 && (
            <div style={{ opacity: heroVisible ? 1 : 0, transition: 'opacity 1s 1s ease' }}>
              <p style={{ fontSize: '0.7rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: '0.65rem', fontWeight: 700 }}>Trending This Week</p>
              <div className="trending-strip">
                {trending.map(function(item) {
                  return (
                    <div key={item.id} className="trending-pill" onClick={function() { setSelected(item); }}>
                      {item.poster ? <img src={item.poster} alt={item.title} /> : <span>{item.media_type === 'series' ? '📺' : '🎬'}</span>}
                      <span>{item.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STATS */}
      <div ref={statsRef} style={{ position: 'relative', zIndex: 2, padding: '3rem 2rem', background: 'linear-gradient(180deg, transparent 0%, rgba(240,192,64,0.03) 50%, transparent 100%)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
          {[
            { val: '1M+', label: 'Movies & Series', icon: '🎬' },
            { val: '14',  label: 'Genres',           icon: '🎭' },
            { val: 'AI',  label: 'Recommendations',  icon: '🤖' },
            { val: '∞',   label: 'Discoveries',      icon: '✨' },
          ].map(function(s, i) {
            return (
              <div key={s.label} style={{ textAlign: 'center', padding: '1.5rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, opacity: statsVisible ? 1 : 0, transform: statsVisible ? 'translateY(0)' : 'translateY(30px)', transition: 'all 0.6s ' + (i * 0.15) + 's ease' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{s.icon}</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem', color: 'var(--gold)', letterSpacing: '2px', lineHeight: 1 }}>{s.val}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '0.4rem' }}>{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ position: 'relative', zIndex: 2, padding: '4rem 2rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '3px', fontWeight: 700, marginBottom: '0.75rem' }}>Simple Process</p>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem', letterSpacing: '4px' }}>How It Works</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          {steps.map(function(s, i) {
            return (
              <div key={s.title} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.5rem', transition: 'all 0.3s ease', cursor: 'default', animation: 'fadeSlideIn 0.6s ' + (i * 0.15) + 's both' }}
                onMouseEnter={function(e) { e.currentTarget.style.borderColor = 'rgba(240,192,64,0.4)'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)'; }}
                onMouseLeave={function(e) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{s.icon}</div>
                <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '0.95rem' }}>{s.title}</h3>
                <p style={{ color: 'var(--dim)', fontSize: '0.85rem', lineHeight: 1.65 }}>{s.desc}</p>
                <div style={{ marginTop: '1rem', height: 2, background: 'linear-gradient(90deg, var(--gold), transparent)', borderRadius: 1, width: '40%' }} />
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '2rem', opacity: 0.15 }}>
        <FilmStrip vertical={false} />
      </div>

      {selected && <MediaModal item={selected} onClose={function() { setSelected(null); }} />}
    </div>
  );
}