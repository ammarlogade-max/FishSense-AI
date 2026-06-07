import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  { icon:'🗺️', title:'Smart Water Detection',  desc:'Detects every river, lake, pond — even tiny village water bodies — near you using OpenStreetMap.' },
  { icon:'🐟', title:'Dynamic Fish Prediction', desc:'No hardcoding. Fish predictions based on water type, season, temperature and time of day.' },
  { icon:'🪱', title:'Bait & Technique Engine', desc:'Perfect bait, hook size, line weight and fishing technique for every fish and condition.' },
  { icon:'⏰', title:'Best Time Predictor',      desc:'Know exactly when fish are most active today based on weather, moon and species behavior.' },
  { icon:'🌊', title:'Water Quality Analyzer',  desc:'Describe what you see — color, smell, turbidity — and get instant fishing conditions score.' },
  { icon:'📊', title:'Actionable Output',        desc:'Simple, practical answers. No science jargon. Just: what to catch, what bait, what depth.' },
];

const stats = [
  { n:'15+',    l:'Fish Species' },
  { n:'60+',    l:'Fishing Spots' },
  { n:'50+',    l:'Bait Types' },
  { n:'100%',   l:'Free to Use' },
];

export default function HomePage() {
  return (
    <div className="page" style={{ paddingTop: 100 }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 60px' }}>
        <div className="badge badge-blue" style={{ marginBottom: 16, fontSize: '0.78rem' }}>
          🇮🇳 Built for Every Indian Fisherman
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.1, marginBottom: 16, letterSpacing: '-1px' }}>
          Stop Guessing.{' '}
          <span style={{ color: 'var(--primary)' }}>Fish Smarter</span>{' '}
          with AI.
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '1rem', marginBottom: 28, lineHeight: 1.7 }}>
          FishSense AI detects every water body near you, predicts which fish are present right now,
          and tells you exactly what bait to use — all based on real conditions.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/map" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
            📍 Find Spots Near Me
          </Link>
          <Link to="/water" className="btn btn-outline btn-lg" style={{ textDecoration: 'none' }}>
            🌊 Analyze Water
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 60 }}>
        {stats.map(s => (
          <div key={s.l} className="card" style={{ textAlign: 'center', padding: '20px 12px' }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>{s.n}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <h2 style={{ textAlign: 'center', marginBottom: 8, fontSize: '1.6rem' }}>Everything in One App</h2>
      <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 28, fontSize: '0.88rem' }}>
        Built specifically for India's rivers, lakes and ponds
      </p>
      <div className="grid-3" style={{ marginBottom: 60 }}>
        {features.map(f => (
          <div key={f.title} className="card fade-in"
            style={{ transition: 'all 0.2s', cursor: 'default' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
            <div style={{ fontSize: '2rem', marginBottom: 10 }}>{f.icon}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, marginBottom: 6 }}>{f.title}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.85rem', lineHeight: 1.65 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="card" style={{ background: 'linear-gradient(135deg,rgba(0,212,255,0.05),rgba(0,255,136,0.03))', marginBottom: 40 }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>How It Works</h2>
        <div className="grid-4">
          {[
            ['1', '📍 Open App', 'Allow location. App detects your GPS instantly.'],
            ['2', '🏞️ See Water Bodies', 'All rivers, lakes, ponds near you appear on map from OpenStreetMap.'],
            ['3', '👆 Tap Any Water Body', 'Get fish predictions, best bait, depth and timing for that exact spot.'],
            ['4', '🎣 Go Fishing', 'Follow the simple instructions. No guesswork needed.'],
          ].map(([n,t,d]) => (
            <div key={n} style={{ textAlign: 'center' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,212,255,0.15)', border: '2px solid rgba(0,212,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontFamily: "'Syne',sans-serif", fontWeight: 800, color: 'var(--primary)' }}>{n}</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{t}</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.82rem', lineHeight: 1.6 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ marginBottom: 8 }}>Ready to catch more fish? 🎣</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 20, fontSize: '0.9rem' }}>It's completely free. No account needed to start.</p>
        <Link to="/map" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
          📍 Start Now — Find Spots Near Me
        </Link>
      </div>
    </div>
  );
}
