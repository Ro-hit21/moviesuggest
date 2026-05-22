import React, { useEffect, useRef, useState } from 'react';

export function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(function() {
    var canvas = canvasRef.current;
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var animId;
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    var particles = Array.from({ length: 80 }, function() {
      return { x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 1.5 + 0.3, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, alpha: Math.random() * 0.5 + 0.1, gold: Math.random() > 0.7 };
    });
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(function(p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold ? 'rgba(240,192,64,' + p.alpha + ')' : 'rgba(180,160,255,' + p.alpha + ')';
        ctx.fill();
      });
      particles.forEach(function(a, i) {
        particles.slice(i + 1).forEach(function(b) {
          var dx = a.x - b.x; var dy = a.y - b.y; var dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 100) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = 'rgba(240,192,64,' + (0.05 * (1 - dist/100)) + ')'; ctx.lineWidth = 0.5; ctx.stroke(); }
        });
      });
      animId = requestAnimationFrame(draw);
    }
    draw();
    return function() { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0, opacity: 0.4 }} />;
}

export function FilmReel3D({ size }) {
  size = size || 320;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 320 320" style={{ animation: 'reelSpin 12s linear infinite' }}>
        <defs>
          <radialGradient id="reelGrad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#2a2a3e" />
            <stop offset="100%" stopColor="#0d0d1a" />
          </radialGradient>
          <radialGradient id="hubGrad" cx="40%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#f0c040" />
            <stop offset="60%" stopColor="#c89020" />
            <stop offset="100%" stopColor="#8a5f00" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle cx="160" cy="160" r="148" fill="none" stroke="rgba(240,192,64,0.15)" strokeWidth="2" />
        <circle cx="160" cy="160" r="144" fill="url(#reelGrad)" stroke="rgba(240,192,64,0.3)" strokeWidth="1.5" />
        {Array.from({ length: 16 }, function(_, i) {
          var angle = (i / 16) * Math.PI * 2 - Math.PI / 2;
          var x = 160 + Math.cos(angle) * 122; var y = 160 + Math.sin(angle) * 122;
          return <g key={i}><circle cx={x} cy={y} r="9" fill="#0d0d1a" stroke="rgba(240,192,64,0.4)" strokeWidth="1" /><circle cx={x} cy={y} r="5" fill="#18182a" /></g>;
        })}
        <circle cx="160" cy="160" r="96" fill="none" stroke="rgba(240,192,64,0.2)" strokeWidth="1" />
        {[0, 120, 240].map(function(deg) {
          var rad = (deg - 90) * Math.PI / 180;
          var x1 = 160 + Math.cos(rad) * 36; var y1 = 160 + Math.sin(rad) * 36;
          var x2 = 160 + Math.cos(rad) * 90; var y2 = 160 + Math.sin(rad) * 90;
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(240,192,64,0.5)" strokeWidth="8" strokeLinecap="round" />;
        })}
        {Array.from({ length: 6 }, function(_, i) {
          var angle = (i / 6) * Math.PI * 2 - Math.PI / 2 + Math.PI / 6;
          var cx = 160 + Math.cos(angle) * 68; var cy = 160 + Math.sin(angle) * 68;
          return <g key={i} transform={'rotate(' + (i * 60 + 30) + ' 160 160)'}><rect x={cx - 12} y={cy - 8} width="24" height="16" rx="3" fill="rgba(240,192,64,0.08)" stroke="rgba(240,192,64,0.35)" strokeWidth="1" /></g>;
        })}
        <circle cx="160" cy="160" r="34" fill="url(#hubGrad)" filter="url(#glow)" />
        <circle cx="160" cy="160" r="28" fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth="2" />
        <circle cx="160" cy="160" r="14" fill="#0d0d1a" />
        <circle cx="160" cy="160" r="6" fill="rgba(240,192,64,0.8)" />
        <ellipse cx="152" cy="152" rx="8" ry="5" fill="rgba(255,255,255,0.15)" transform="rotate(-30 152 152)" />
      </svg>
    </div>
  );
}

export function FloatingGenres() {
  var genres = ['Action', 'Horror', 'Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Fantasy', 'Romance'];
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {genres.map(function(g, i) {
        var delay = i * 0.8; var dur = 6 + (i % 3) * 2; var left = 5 + (i * 12) % 85;
        return (
          <div key={g} style={{ position: 'absolute', bottom: '-40px', left: left + '%', background: 'rgba(240,192,64,0.06)', border: '1px solid rgba(240,192,64,0.15)', color: 'rgba(240,192,64,0.5)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', animation: 'floatUp ' + dur + 's ' + delay + 's infinite ease-in-out', whiteSpace: 'nowrap' }}>
            {g}
          </div>
        );
      })}
    </div>
  );
}

export function SpotlightCursor() {
  var spotRef = useRef(null);
  useEffect(function() {
    var el = spotRef.current; if (!el) return;
    function onMove(e) { el.style.left = (e.clientX - 200) + 'px'; el.style.top = (e.clientY - 200) + 'px'; }
    window.addEventListener('mousemove', onMove);
    return function() { window.removeEventListener('mousemove', onMove); };
  }, []);
  return <div ref={spotRef} style={{ position: 'fixed', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(240,192,64,0.04) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0, transition: 'left 0.1s ease, top 0.1s ease' }} />;
}

export function FilmStrip({ vertical }) {
  var holes = Array.from({ length: 12 }, function(_, i) { return i; });
  if (vertical) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px 4px', background: '#0a0a12', border: '1px solid rgba(240,192,64,0.1)', borderRadius: '4px' }}>
        {holes.map(function(i) { return <div key={i} style={{ width: 12, height: 8, background: 'rgba(240,192,64,0.15)', borderRadius: '2px', border: '1px solid rgba(240,192,64,0.2)' }} />; })}
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'row', gap: '6px', padding: '4px 8px', background: '#0a0a12', border: '1px solid rgba(240,192,64,0.1)', borderRadius: '4px' }}>
      {holes.map(function(i) { return <div key={i} style={{ width: 8, height: 12, background: 'rgba(240,192,64,0.15)', borderRadius: '2px', border: '1px solid rgba(240,192,64,0.2)' }} />; })}
    </div>
  );
}

export function PageTransition({ children }) {
  var [visible, setVisible] = useState(false);
  useEffect(function() { var t = setTimeout(function() { setVisible(true); }, 50); return function() { clearTimeout(t); }; }, []);
  return <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(16px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>{children}</div>;
}