import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const loc      = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const token = localStorage.getItem('fs_token');
  const user  = JSON.parse(localStorage.getItem('fs_user') || '{}');

  const logout = () => {
    localStorage.removeItem('fs_token');
    localStorage.removeItem('fs_user');
    navigate('/');
    setOpen(false);
  };

  const isActive = p => loc.pathname === p;

  const links = [
    { to: '/map',      label: '🗺️ Map' },
    { to: '/species',  label: '🐟 Species' },
    { to: '/water',    label: '🌊 Water' },
  ];
  const authLinks = [
    { to: '/dashboard',  label: '📊 Dashboard' },
    { to: '/journal',    label: '📓 Journal' },
    { to: '/community',  label: '👥 Community' },
  ];

  const navStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
    background: 'rgba(2,12,20,0.95)', backdropFilter: 'blur(16px)',
    borderBottom: '1px solid #112236', height: 60,
    display: 'flex', alignItems: 'center', padding: '0 20px',
    justifyContent: 'space-between',
  };

  return (
    <nav style={navStyle}>
      {/* Brand */}
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: '1.3rem' }}>🎣</span>
        <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.2rem', color: '#00d4ff' }}>
          Fish<span style={{ color: '#00ff88' }}>Sense</span> AI
        </span>
      </Link>

      {/* Desktop links */}
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} className="hide-mobile">
        {links.map(l => (
          <Link key={l.to} to={l.to} className={`btn btn-outline btn-sm ${isActive(l.to) ? 'active' : ''}`}
            style={{ textDecoration: 'none', borderColor: isActive(l.to) ? 'var(--primary)' : 'transparent' }}>
            {l.label}
          </Link>
        ))}
        {token && authLinks.map(l => (
          <Link key={l.to} to={l.to} className={`btn btn-outline btn-sm ${isActive(l.to) ? 'active' : ''}`}
            style={{ textDecoration: 'none', borderColor: isActive(l.to) ? 'var(--primary)' : 'transparent' }}>
            {l.label}
          </Link>
        ))}
        {token ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 8 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>👤 {user.name}</span>
            <button className="btn btn-outline btn-sm" onClick={logout}>Logout</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
            <Link to="/login"    className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>Register</Link>
          </div>
        )}
      </div>

      {/* Mobile hamburger */}
      <button onClick={() => setOpen(!open)}
        style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: '1.4rem', cursor: 'pointer', display: 'none' }}
        className="mobile-menu-btn">
        {open ? '✕' : '☰'}
      </button>

      {/* Mobile dropdown */}
      {open && (
        <div style={{
          position: 'absolute', top: 60, left: 0, right: 0,
          background: 'var(--card)', borderBottom: '1px solid var(--border)',
          padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: 8, zIndex: 999,
        }}>
          {[...links, ...(token ? authLinks : [])].map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              style={{ color: 'var(--text)', textDecoration: 'none', padding: '8px 0', fontSize: '0.9rem' }}>
              {l.label}
            </Link>
          ))}
          <hr style={{ borderColor: 'var(--border)', margin: '4px 0' }} />
          {token ? (
            <button className="btn btn-outline btn-sm" onClick={logout} style={{ alignSelf: 'flex-start' }}>Logout</button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login"    className="btn btn-outline btn-sm" onClick={() => setOpen(false)} style={{ textDecoration: 'none' }}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setOpen(false)} style={{ textDecoration: 'none' }}>Register</Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .hide-mobile { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
