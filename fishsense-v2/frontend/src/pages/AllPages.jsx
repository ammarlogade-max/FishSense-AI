// ─── SpeciesPage.jsx ─────────────────────────────────────────────────────────
import React, { useState, useEffect } from 'react';
import { fishAPI } from '../services/api';
import toast from 'react-hot-toast';

export function SpeciesPage() {
  const [all, setAll]       = useState([]);
  const [filtered, setFilt] = useState([]);
  const [search, setSearch] = useState('');
  const [typeF, setTypeF]   = useState('all');
  const [selected, setSel]  = useState(null);
  const [bait, setBait]     = useState(null);

  useEffect(() => {
    fishAPI.getAllSpecies().then(r => { setAll(r.data.species||[]); setFilt(r.data.species||[]); }).catch(()=>{});
  }, []);

  useEffect(() => {
    let r = all;
    if (search) r = r.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.hindi?.includes(search));
    if (typeF !== 'all') r = r.filter(s => s.water_types?.includes(typeF));
    setFilt(r);
  }, [search, typeF, all]);

  const loadBait = async sp => {
    try { const r = await fishAPI.getBait({ species: sp.name }); setBait(r.data); } catch {}
  };

  return (
    <div className="page">
      <h1 className="page-title">🐟 Fish Species Guide</h1>
      <p className="page-sub">{all.length} Indian species with complete fishing guide</p>
      <div className="flex gap-2 flex-wrap" style={{ marginBottom:16 }}>
        <input className="form-input" style={{ flex:1, minWidth:200 }} placeholder="Search species..." value={search} onChange={e=>setSearch(e.target.value)} />
        <select className="form-select" style={{ width:160 }} value={typeF} onChange={e=>setTypeF(e.target.value)}>
          <option value="all">All Water Types</option>
          {['river','pond','lake','sea','estuary','backwater','hill_stream'].map(t=><option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <p className="text-muted text-sm" style={{ marginBottom:12 }}>Showing {filtered.length} species</p>
      <div className="grid-3">
        {filtered.map(s => (
          <div key={s.name} className="card" style={{ cursor:'pointer', transition:'all 0.18s' }}
            onClick={()=>{ setSel(s); loadBait(s); setBait(null); }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--primary)';e.currentTarget.style.transform='translateY(-2px)';}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='translateY(0)';}}>
            <div className="flex justify-between" style={{ marginBottom:8 }}>
              <div>
                <div style={{ fontWeight:700 }}>{s.name}</div>
                <div style={{ fontSize:'0.78rem', color:'var(--muted)' }}>{s.hindi}</div>
              </div>
              <span className="badge badge-blue" style={{ textTransform:'capitalize' }}>{s.layer}</span>
            </div>
            <div className="flex gap-1 flex-wrap" style={{ marginBottom:6 }}>
              {s.water_types?.map(w=><span key={w} className="badge badge-blue" style={{ fontSize:'0.68rem' }}>{w}</span>)}
            </div>
            <div style={{ fontSize:'0.8rem', color:'var(--green)' }}>🪱 {s.top_bait}</div>
            <div style={{ fontSize:'0.78rem', color:'var(--muted)', marginTop:3 }}>⚖️ {s.weight_range}</div>
          </div>
        ))}
      </div>

      {selected && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:200, padding:16 }}
          onClick={()=>{setSel(null);setBait(null);}}>
          <div className="card fade-in" style={{ maxWidth:580, width:'100%', maxHeight:'88vh', overflowY:'auto' }} onClick={e=>e.stopPropagation()}>
            <div className="flex justify-between" style={{ marginBottom:16 }}>
              <div>
                <h2>{selected.name}</h2>
                <div style={{ fontSize:'0.82rem', color:'var(--muted)', fontStyle:'italic' }}>{selected.scientific}</div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={()=>{setSel(null);setBait(null);}}>✕</button>
            </div>
            <div className="grid-2" style={{ marginBottom:12 }}>
              <div className="card2"><div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:3 }}>HINDI NAME</div><div style={{ fontWeight:600 }}>{selected.hindi}</div></div>
              <div className="card2"><div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:3 }}>WEIGHT RANGE</div><div style={{ fontWeight:600 }}>{selected.weight_range}</div></div>
            </div>
            {bait && (
              <>
                <div className="card2" style={{ marginBottom:10 }}>
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:6 }}>🌿 NATURAL BAITS</div>
                  <div className="flex gap-2 flex-wrap">
                    {bait.natural_baits?.map(b=><span key={b} className="badge badge-green">{b}</span>)}
                  </div>
                </div>
                {bait.artificial_lures?.length>0 && (
                  <div className="card2" style={{ marginBottom:10 }}>
                    <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:6 }}>🎯 ARTIFICIAL LURES</div>
                    <div className="flex gap-2 flex-wrap">
                      {bait.artificial_lures.map(b=><span key={b} className="badge badge-amber">{b}</span>)}
                    </div>
                  </div>
                )}
                <div className="card2" style={{ marginBottom:10 }}>
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:6 }}>⚙️ SETUP</div>
                  <div style={{ fontSize:'0.85rem' }}>Hook: <strong>{bait.hook_size}</strong> • Line: <strong>{bait.line_weight}</strong></div>
                </div>
                <div className="card2" style={{ marginBottom:10 }}>
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:4 }}>🎣 TECHNIQUE</div>
                  <div style={{ fontSize:'0.85rem' }}>{bait.technique}</div>
                </div>
                <div style={{ padding:'10px 12px', background:'rgba(0,212,255,0.06)', borderRadius:8, borderLeft:'2px solid rgba(0,212,255,0.3)', fontSize:'0.82rem', lineHeight:1.6 }}>
                  💡 {bait.tip}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── WaterAnalyzer.jsx ────────────────────────────────────────────────────────
export function WaterAnalyzer() {
  const [form, setForm] = useState({ color:'clear', turbidity:'slight', smell:'none', foam:'none', flow:'moderate', surroundings:'rural', water_type:'pond', temperature:25 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [img, setImg]         = useState(null);
  const [preview, setPreview] = useState(null);

  const analyze = async () => {
    setLoading(true);
    try {
      const r = await fishAPI.analyzeWater(form);
      setResult(r.data);
    } catch { toast.error('Analysis failed'); }
    finally { setLoading(false); }
  };

  const scoreColor = s => s>=8?'#00ff88':s>=6?'#ffb020':s>=4?'#ff8c42':'#ff3d5a';

  return (
    <div className="page">
      <h1 className="page-title">🌊 Water Quality Analyzer</h1>
      <p className="page-sub">Describe what you see — get instant fish predictions and bait suggestions</p>
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom:16 }}>📋 Observe & Enter</h3>
          {[
            ['color','🎨 Water Color',[['clear','Crystal Clear'],['light_green','Light Green'],['brown','Brown/Muddy'],['dark_green','Dark Green (algae)'],['grey','Grey'],['black','Black (polluted)']]],
            ['turbidity','👁️ Visibility',[['crystal','Crystal (see bottom)'],['slight','Slightly Cloudy (ideal!)'],['muddy','Muddy'],['very_muddy','Very Muddy']]],
            ['smell','👃 Smell',[['none','No Smell'],['earthy','Earthy/Natural'],['fishy','Fishy ✅ (fish present!)'],['rotten','Rotten/Sulphur'],['sewage','Sewage ❌'],['chemical','Chemical ❌']]],
            ['foam','🫧 Foam on Surface',[['none','No Foam'],['natural','Natural Foam (at rapids)'],['thick_white','Thick White Foam'],['colored','Colored Foam ❌']]],
            ['flow','🌊 Water Flow',[['fast','Fast Flowing'],['moderate','Moderate Flow'],['slow','Slow Moving'],['stagnant','Stagnant']]],
            ['surroundings','🌿 Surroundings',[['forest','Forest/Jungle'],['rural','Rural/Village'],['agriculture','Agricultural'],['urban','Urban/City'],['industrial','Industrial ❌']]],
            ['water_type','💧 Water Body Type',[['river','River'],['pond','Pond'],['lake','Lake'],['reservoir','Reservoir'],['estuary','Estuary/Backwater'],['sea','Sea/Coastal']]],
          ].map(([k,lb,opts]) => (
            <div className="form-group" key={k}>
              <label className="form-label">{lb}</label>
              <select className="form-select" value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}>
                {opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">🌡️ Water Temperature (°C)</label>
            <input className="form-input" type="number" value={form.temperature} min={5} max={45}
              onChange={e=>setForm({...form,temperature:Number(e.target.value)})} />
          </div>
          <button className="btn btn-primary" style={{ width:'100%', padding:'10px' }} onClick={analyze} disabled={loading}>
            {loading ? '🔬 Analyzing...' : '🔬 Analyze Water & Predict Fish'}
          </button>
        </div>

        <div>
          {!result ? (
            <div className="card" style={{ textAlign:'center', padding:'3rem' }}>
              <div style={{ fontSize:'4rem', marginBottom:16 }}>🌊</div>
              <h3 style={{ marginBottom:8 }}>No analysis yet</h3>
              <p className="text-muted" style={{ fontSize:'0.88rem' }}>Fill in the observations on the left and click Analyze</p>
              <div style={{ marginTop:20, textAlign:'left' }}>
                <div className="card2">
                  <p style={{ fontWeight:600, marginBottom:8 }}>💡 How to use:</p>
                  {['Go to your fishing spot','Observe the water carefully','Answer all questions','Get fish predictions instantly'].map((t,i)=>(
                    <div key={i} style={{ display:'flex', gap:8, marginBottom:6, fontSize:'0.85rem' }}>
                      <span style={{ color:'var(--primary)', fontWeight:700, minWidth:20 }}>{i+1}.</span>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="fade-in">
              {/* Score */}
              <div className="card" style={{ textAlign:'center', marginBottom:12, borderColor:`${scoreColor(result.water_quality.score)}50` }}>
                <div style={{ fontSize:'3.5rem', fontWeight:800, color:scoreColor(result.water_quality.score), fontFamily:"'Syne',sans-serif" }}>
                  {result.water_quality.score}<span style={{ fontSize:'1.2rem', color:'var(--muted)' }}>/10</span>
                </div>
                <div style={{ fontWeight:700, color:scoreColor(result.water_quality.score), marginBottom:6 }}>{result.water_quality.verdict}</div>
                <div style={{ fontSize:'0.88rem', color:'var(--muted)' }}>{result.fishing_advice}</div>
              </div>
              {/* Positives */}
              {result.water_quality.positives?.length > 0 && (
                <div className="card" style={{ marginBottom:10, borderColor:'rgba(0,255,136,0.3)' }}>
                  <div style={{ fontWeight:600, color:'var(--green)', marginBottom:8 }}>✅ Good Signs</div>
                  {result.water_quality.positives.map((p,i)=><div key={i} style={{ fontSize:'0.85rem', marginBottom:3 }}>{p}</div>)}
                </div>
              )}
              {/* Issues */}
              {result.water_quality.issues?.length > 0 && (
                <div className="card" style={{ marginBottom:10, borderColor:'rgba(255,61,90,0.3)' }}>
                  <div style={{ fontWeight:600, color:'var(--danger)', marginBottom:8 }}>⚠️ Issues Found</div>
                  {result.water_quality.issues.map((p,i)=><div key={i} style={{ fontSize:'0.85rem', marginBottom:3 }}>{p}</div>)}
                </div>
              )}
              {/* Baits */}
              <div className="card" style={{ marginBottom:10 }}>
                <div style={{ fontWeight:600, marginBottom:8 }}>🪱 Best Baits for These Conditions</div>
                <div className="flex gap-2 flex-wrap">
                  {result.recommended_baits?.map(b=><span key={b} className="badge badge-green">{b}</span>)}
                </div>
              </div>
              {/* Fish */}
              {result.fish_predictions?.slice(0,3).map((f,i)=>(
                <div key={i} className="card" style={{ marginBottom:8, borderLeft:`3px solid ${scoreColor(f.probability)}` }}>
                  <div className="flex justify-between items-center">
                    <div style={{ fontWeight:600 }}>{f.name} <span style={{ color:'var(--muted)', fontSize:'0.82rem' }}>({f.hindi})</span></div>
                    <span style={{ fontWeight:800, color:scoreColor(f.probability), fontFamily:"'Syne',sans-serif" }}>{f.probability}%</span>
                  </div>
                  <div style={{ fontSize:'0.8rem', color:'var(--muted)', marginTop:3 }}>🎣 {f.technique?.split('—')[0]}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── DashboardPage.jsx ────────────────────────────────────────────────────────
export function DashboardPage() {
  const [stats, setStats]   = useState(null);
  const [catches, setCatch] = useState([]);
  const user = JSON.parse(localStorage.getItem('fs_user')||'{}');
  const { catchesAPI } = require('../services/api');

  useEffect(() => {
    catchesAPI.getStats().then(r=>setStats(r.data)).catch(()=>{});
    catchesAPI.getMy().then(r=>setCatch(r.data?.slice(0,6)||[])).catch(()=>{});
  }, []);

  return (
    <div className="page">
      <h1 className="page-title">📊 Dashboard</h1>
      <p className="page-sub">Welcome back, {user.name||'Fisherman'}! 🎣</p>
      {stats && (
        <div className="grid-4" style={{ marginBottom:20 }}>
          {[['Total Catches',stats.total_catches,'var(--primary)'],['Total Weight',`${stats.total_weight_kg} kg`,'var(--green)'],['Species',stats.species_count,'var(--amber)'],['Favorite Bait',stats.favorite_bait,'#c084fc']].map(([l,v,c])=>(
            <div key={l} className="card" style={{ textAlign:'center' }}>
              <div style={{ fontSize:'1.6rem', fontWeight:800, color:c, fontFamily:"'Syne',sans-serif" }}>{v}</div>
              <div style={{ fontSize:'0.78rem', color:'var(--muted)', marginTop:4 }}>{l}</div>
            </div>
          ))}
        </div>
      )}
      <div className="card">
        <h3 style={{ marginBottom:12 }}>🐟 Recent Catches</h3>
        {catches.length === 0
          ? <p className="text-muted">No catches yet. Go fishing and log your first catch!</p>
          : catches.map((c,i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom: i<catches.length-1?'1px solid var(--border)':'none' }}>
              <div>
                <div style={{ fontWeight:500 }}>{c.species}</div>
                <div style={{ fontSize:'0.78rem', color:'var(--muted)' }}>🪱 {c.bait_used} • 📅 {new Date(c.created_at).toLocaleDateString('en-IN')}</div>
              </div>
              <div style={{ color:'var(--green)', fontWeight:600 }}>{c.weight_kg} kg</div>
            </div>
          ))}
      </div>
    </div>
  );
}

// ─── JournalPage.jsx ──────────────────────────────────────────────────────────
export function JournalPage() {
  const [catches, setCatch] = useState([]);
  const [form, setForm]     = useState({ species:'', weight_kg:'', bait_used:'', notes:'', is_released:false });
  const [show, setShow]     = useState(false);
  const { catchesAPI }      = require('../services/api');
  const toast               = require('react-hot-toast').default;

  useEffect(() => { catchesAPI.getMy().then(r=>setCatch(r.data||[])).catch(()=>{}); }, []);

  const logCatch = async () => {
    try {
      await catchesAPI.log(form);
      toast.success('Catch logged! 🎣');
      setShow(false); setForm({ species:'', weight_kg:'', bait_used:'', notes:'', is_released:false });
      catchesAPI.getMy().then(r=>setCatch(r.data||[]));
    } catch { toast.error('Failed to log'); }
  };

  return (
    <div className="page">
      <div className="flex justify-between items-center" style={{ marginBottom:20 }}>
        <div><h1 className="page-title">📓 Fishing Journal</h1><p className="page-sub">Log every catch and track your fishing history</p></div>
        <button className="btn btn-primary" onClick={()=>setShow(!show)}>+ Log Catch</button>
      </div>
      {show && (
        <div className="card fade-in" style={{ marginBottom:16 }}>
          <h3 style={{ marginBottom:12 }}>Log New Catch</h3>
          <div className="grid-2">
            {[['Species','text','species','e.g. Rohu'],['Weight (kg)','number','weight_kg','1.5'],['Bait Used','text','bait_used','Earthworms'],['Notes','text','notes','Any observations...']].map(([lb,ty,k,ph])=>(
              <div className="form-group" key={k}>
                <label className="form-label">{lb}</label>
                <input className="form-input" type={ty} placeholder={ph} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} />
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:12 }}>
            <input type="checkbox" id="rel" checked={form.is_released} onChange={e=>setForm({...form,is_released:e.target.checked})} />
            <label htmlFor="rel" style={{ fontSize:'0.88rem', cursor:'pointer' }}>Fish was released (catch & release)</label>
          </div>
          <button className="btn btn-primary" onClick={logCatch}>Save Catch</button>
        </div>
      )}
      {catches.map((c,i)=>(
        <div key={i} className="card" style={{ marginBottom:10, display:'flex', gap:12, alignItems:'center' }}>
          <div style={{ fontSize:'2rem' }}>🐟</div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:600 }}>{c.species}</div>
            <div style={{ fontSize:'0.8rem', color:'var(--muted)' }}>⚖️ {c.weight_kg}kg • 🪱 {c.bait_used} • 📅 {new Date(c.created_at).toLocaleDateString('en-IN')}</div>
            {c.notes && <div style={{ fontSize:'0.8rem', marginTop:2 }}>{c.notes}</div>}
          </div>
          {c.is_released && <span className="badge badge-green">Released 🫁</span>}
        </div>
      ))}
      {catches.length===0 && <div className="card" style={{ textAlign:'center', padding:'2rem' }}><p className="text-muted">No catches yet. Log your first catch!</p></div>}
    </div>
  );
}

// ─── CommunityPage.jsx ────────────────────────────────────────────────────────
export function CommunityPage() {
  const [feed, setFeed]   = useState([]);
  const [lb, setLb]       = useState([]);
  const [tab, setTab]     = useState('feed');
  const { communityAPI }  = require('../services/api');

  useEffect(()=>{
    communityAPI.getFeed().then(r=>setFeed(r.data||[])).catch(()=>{});
    communityAPI.leaderboard().then(r=>setLb(r.data||[])).catch(()=>{});
  },[]);

  return (
    <div className="page">
      <h1 className="page-title">👥 Fishermen Community</h1>
      <p className="page-sub">Share catches, discover spots, compete with fishermen across India</p>
      <div className="tabs">
        <button className={`tab ${tab==='feed'?'active':''}`} onClick={()=>setTab('feed')}>📰 Feed</button>
        <button className={`tab ${tab==='lb'?'active':''}`} onClick={()=>setTab('lb')}>🏆 Leaderboard</button>
      </div>
      {tab==='feed' ? (
        feed.length===0
          ? <div className="card" style={{ textAlign:'center', padding:'2rem' }}><p className="text-muted">No posts yet. Be the first to share!</p></div>
          : feed.map((p,i)=>(
            <div key={i} className="card" style={{ marginBottom:12 }}>
              <div style={{ display:'flex', gap:10, marginBottom:10, alignItems:'center' }}>
                <div style={{ width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,var(--primary),var(--green))', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color:'#000', fontFamily:"'Syne',sans-serif" }}>{(p.users?.name||'?')[0]}</div>
                <div>
                  <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{p.users?.name}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--muted)' }}>{p.users?.state} • {new Date(p.created_at).toLocaleDateString('en-IN')}</div>
                </div>
              </div>
              {p.caption && <p style={{ fontSize:'0.88rem', marginBottom:8 }}>{p.caption}</p>}
              <div style={{ fontSize:'0.78rem', color:'var(--muted)' }}>❤️ {p.likes} likes</div>
            </div>
          ))
      ) : (
        <div className="card">
          <h3 style={{ marginBottom:12 }}>🏆 Top Fishermen</h3>
          {lb.map((e,i)=>(
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:i<lb.length-1?'1px solid var(--border)':'none' }}>
              <div style={{ width:32, height:32, borderRadius:'50%', background:i<3?'var(--amber)':'var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.9rem' }}>
                {i===0?'🥇':i===1?'🥈':i===2?'🥉':e.rank}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500 }}>{e.user?.name}</div>
                <div style={{ fontSize:'0.78rem', color:'var(--muted)' }}>{e.user?.district}, {e.user?.state}</div>
              </div>
              <div style={{ color:'var(--primary)', fontWeight:600 }}>{e.count} catches</div>
            </div>
          ))}
          {lb.length===0 && <p className="text-muted">No data yet. Start logging catches!</p>}
        </div>
      )}
    </div>
  );
}

// ─── LoginPage.jsx ────────────────────────────────────────────────────────────
export function LoginPage() {
  const [form, setForm] = useState({ phone:'', password:'' });
  const [loading, setL] = useState(false);
  const navigate        = require('react-router-dom').useNavigate();
  const { authAPI }     = require('../services/api');
  const toast           = require('react-hot-toast').default;
  const { Link }        = require('react-router-dom');

  const submit = async () => {
    setL(true);
    try {
      const r = await authAPI.login(form);
      localStorage.setItem('fs_token', r.data.token);
      localStorage.setItem('fs_user', JSON.stringify(r.data.user));
      toast.success('Welcome back! 🎣');
      navigate('/dashboard');
    } catch { toast.error('Invalid credentials'); }
    finally { setL(false); }
  };

  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'calc(100vh - 60px)', padding:20 }}>
      <div className="card" style={{ width:'100%', maxWidth:420 }}>
        <h2 style={{ marginBottom:4 }}>Welcome Back 🎣</h2>
        <p className="text-muted text-sm" style={{ marginBottom:24 }}>Login to your FishSense account</p>
        <div className="form-group"><label className="form-label">Phone Number</label><input className="form-input" placeholder="Enter phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
        <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" placeholder="Enter password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} onKeyDown={e=>e.key==='Enter'&&submit()} /></div>
        <button className="btn btn-primary" style={{ width:'100%', padding:10, marginTop:4 }} onClick={submit} disabled={loading}>{loading?'Logging in...':'Login'}</button>
        <p style={{ textAlign:'center', marginTop:16, fontSize:'0.88rem', color:'var(--muted)' }}>
          No account? <Link to="/register" style={{ color:'var(--primary)' }}>Register Free</Link>
        </p>
      </div>
    </div>
  );
}

// ─── RegisterPage.jsx ─────────────────────────────────────────────────────────
export function RegisterPage() {
  const [form, setForm] = useState({ name:'', phone:'', password:'', language:'hindi', state:'', district:'' });
  const [loading, setL] = useState(false);
  const navigate        = require('react-router-dom').useNavigate();
  const { authAPI }     = require('../services/api');
  const toast           = require('react-hot-toast').default;
  const { Link }        = require('react-router-dom');

  const states = ['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','J&K','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Uttar Pradesh','Uttarakhand','West Bengal','Andaman & Nicobar','Lakshadweep','Delhi'];

  const submit = async () => {
    setL(true);
    try {
      const r = await authAPI.register(form);
      localStorage.setItem('fs_token', r.data.token);
      localStorage.setItem('fs_user', JSON.stringify(r.data.user));
      toast.success('Account created! 🎣');
      navigate('/dashboard');
    } catch { toast.error('Registration failed'); }
    finally { setL(false); }
  };

  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'calc(100vh - 60px)', padding:20 }}>
      <div className="card" style={{ width:'100%', maxWidth:500 }}>
        <h2 style={{ marginBottom:4 }}>Join FishSense AI 🎣</h2>
        <p className="text-muted text-sm" style={{ marginBottom:20 }}>Create your free account</p>
        <div className="grid-2">
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
          <div className="form-group"><label className="form-label">Phone Number</label><input className="form-input" placeholder="10-digit mobile" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
          <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" placeholder="Create password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
          <div className="form-group"><label className="form-label">Language</label>
            <select className="form-select" value={form.language} onChange={e=>setForm({...form,language:e.target.value})}>
              {[['hindi','हिंदी'],['english','English'],['bengali','বাংলা'],['tamil','தமிழ்'],['telugu','తెలుగు'],['marathi','मराठी'],['kannada','ಕನ್ನಡ'],['malayalam','മലയാളം']].map(([v,l])=><option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">State</label>
            <select className="form-select" value={form.state} onChange={e=>setForm({...form,state:e.target.value})}>
              <option value="">Select State</option>
              {states.map(s=><option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">District</label><input className="form-input" placeholder="Your district" value={form.district} onChange={e=>setForm({...form,district:e.target.value})} /></div>
        </div>
        <button className="btn btn-primary" style={{ width:'100%', padding:10, marginTop:4 }} onClick={submit} disabled={loading}>{loading?'Creating...':'Create Free Account'}</button>
        <p style={{ textAlign:'center', marginTop:16, fontSize:'0.88rem', color:'var(--muted)' }}>
          Have an account? <Link to="/login" style={{ color:'var(--primary)' }}>Login</Link>
        </p>
      </div>
    </div>
  );
}

export default SpeciesPage;
