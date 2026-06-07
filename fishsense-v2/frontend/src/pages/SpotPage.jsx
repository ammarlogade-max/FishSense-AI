import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { fishAPI, weatherAPI } from '../services/api';

const scoreColor = s => s >= 80 ? '#00ff88' : s >= 60 ? '#ffb020' : s >= 40 ? '#ff8c42' : '#ff3d5a';
const layerDesc  = l => l === 'surface' ? '🟦 Top 30 cm of water' : l === 'mid' ? '🟩 30 cm – 1 m deep' : '🟫 Near the bottom';

export default function SpotPage() {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const spot  = state?.spot;
  const userLoc = state?.userLoc;

  const [fish,    setFish]    = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [waterQ,  setWaterQ]  = useState({ color:'clear', turbidity:'slight', smell:'none', foam:'none', flow:'moderate', surroundings:'rural' });
  const [showWQ,  setShowWQ]  = useState(false);
  const [wqResult,setWQR]     = useState(null);
  const [tab,     setTab]     = useState('fish');

  useEffect(() => {
    if (!spot) { navigate('/map'); return; }
    const lat = spot.lat || userLoc?.[0];
    const lng = spot.lng || userLoc?.[1];
    loadAll(lat, lng);
  }, []);

  const loadAll = async (lat, lng) => {
    setLoading(true);
    try {
      const now = new Date();
      const [fishRes, wxRes] = await Promise.allSettled([
        fishAPI.predict({
          water_type:      spot.type || 'pond',
          water_condition: 'clear',
          temperature:     25,
          hour:            now.getHours(),
          month:           now.getMonth() + 1,
          region:          spot.state || '',
          depth:           'mid',
        }),
        lat && lng ? weatherAPI.get(lat, lng) : Promise.resolve(null),
      ]);
      if (fishRes.status === 'fulfilled') setFish(fishRes.value.data);
      if (wxRes.status   === 'fulfilled' && wxRes.value) setWeather(wxRes.value.data);
    } catch (e) {
      toast.error('Could not load predictions');
    } finally { setLoading(false); }
  };

  const analyzeWater = async () => {
    try {
      const r = await fishAPI.analyzeWater({ ...waterQ, water_type: spot.type });
      setWQR(r.data);
      // Re-predict with actual condition
      const now = new Date();
      const res = await fishAPI.predict({
        water_type: spot.type, water_condition: r.data.water_quality.condition,
        temperature: weather?.current?.temperature || 25,
        hour: now.getHours(), month: now.getMonth() + 1,
        region: spot.state || '', depth: 'mid',
      });
      setFish(res.data);
      toast.success('Water analyzed! Predictions updated 🎣');
    } catch { toast.error('Analysis failed'); }
  };

  if (!spot) return null;

  return (
    <div className="page">
      {/* Back */}
      <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        ← Back to Map
      </button>

      {/* Spot header */}
      <div className="card fade-in" style={{ marginBottom: 16, background: 'linear-gradient(135deg, rgba(0,212,255,0.06), rgba(0,255,136,0.03))' }}>
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div>
            <h1 style={{ fontSize:'1.5rem', fontWeight:800 }}>{spot.emoji || '💧'} {spot.name}</h1>
            <div style={{ fontSize:'0.85rem', color:'var(--muted)', marginTop:4 }}>
              {spot.label || spot.type} • {spot.distance_km && `${spot.distance_km} km from you`}
              {spot.state && ` • ${spot.state}`}
            </div>
          </div>
          <div className="flex gap-2">
            <a href={spot.google_maps_link} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              🗺️ Open in Google Maps
            </a>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`}
              target="_blank" rel="noopener noreferrer" className="btn btn-green">
              🧭 Get Directions
            </a>
          </div>
        </div>
        <div style={{ marginTop:12, display:'flex', gap:8, flexWrap:'wrap' }}>
          <span className="badge badge-blue">{spot.type}</span>
          {spot.fishing_score && <span className="badge badge-green">Score: {spot.fishing_score}/10</span>}
          <span className="badge badge-amber">📍 {spot.lat?.toFixed(4)}, {spot.lng?.toFixed(4)}</span>
          {spot.source === 'community' && <span className="badge badge-green">🎣 Community Spot</span>}
        </div>
      </div>

      {/* Weather */}
      {weather && (
        <div className="card flex items-center gap-3 flex-wrap fade-in" style={{ marginBottom: 16, padding:'10px 16px' }}>
          <div style={{ width:48, height:48, borderRadius:'50%', border:`3px solid ${weather.fishing_score>=7?'#00ff88':'#ffb020'}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <span style={{ fontSize:'1rem', fontWeight:800, color:weather.fishing_score>=7?'#00ff88':'#ffb020', fontFamily:"'Syne',sans-serif" }}>{weather.fishing_score}</span>
            <span style={{ fontSize:'0.45rem', color:'var(--muted)' }}>/10</span>
          </div>
          {[['🌡️',`${weather.current?.temperature}°C`],['💨',`${weather.current?.wind_speed} km/h`],['🌙',weather.moon_phase?.phase]].map(([ic,vl])=>(
            <div key={ic} style={{ textAlign:'center' }}>
              <div style={{ fontSize:'0.65rem', color:'var(--muted)' }}>{ic}</div>
              <div style={{ fontWeight:600, fontSize:'0.85rem' }}>{vl}</div>
            </div>
          ))}
          <div style={{ flex:1, fontSize:'0.8rem' }}>{weather.fishing_advice?.slice(0,2).map((a,i)=><div key={i}>{a}</div>)}</div>
          <div style={{ fontSize:'0.8rem', color:'var(--primary)' }}>🌙 {weather.moon_phase?.fishing_impact}</div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        {[['fish','🐟 Fish Predictions'],['bait','🪱 Bait & Technique'],['timing','⏰ Best Times'],['water','🌊 Water Quality']].map(([k,l])=>(
          <button key={k} className={`tab ${tab===k?'active':''}`} onClick={()=>setTab(k)}>{l}</button>
        ))}
      </div>

      {loading && (
        <div style={{ textAlign:'center', padding:'3rem' }}>
          <div className="spinner spinner-primary" style={{ width:40, height:40, margin:'0 auto 16px' }} />
          <p className="text-muted">Loading AI predictions...</p>
        </div>
      )}

      {/* Fish predictions tab */}
      {!loading && tab === 'fish' && fish && (
        <div className="fade-in">
          {/* Summary card */}
          {fish.summary && (
            <div className="card" style={{ marginBottom:16, background:'rgba(0,255,136,0.05)', borderColor:'rgba(0,255,136,0.3)' }}>
              <h3 style={{ marginBottom:12, color:'var(--green)' }}>🎯 Quick Answer</h3>
              <div className="grid-2">
                {Object.entries(fish.summary).map(([k,v])=>(
                  <div key={k} style={{ padding:'8px 10px', background:'var(--card2)', borderRadius:8 }}>
                    <div style={{ fontSize:'0.7rem', color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:3 }}>
                      {k.replace(/_/g,' ')}
                    </div>
                    <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fish list */}
          <h3 style={{ marginBottom:12 }}>🐟 Fish Predictions ({fish.fish_predictions?.length || 0} species)</h3>
          {fish.fish_predictions?.map((f,i) => (
            <div key={i} className="card fade-in" style={{ marginBottom:10, borderLeft:`3px solid ${scoreColor(f.probability)}` }}>
              <div className="flex justify-between items-center" style={{ marginBottom:10 }}>
                <div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:'1.05rem', fontWeight:700 }}>{f.name}</div>
                  <div style={{ fontSize:'0.78rem', color:'var(--muted)' }}>{f.hindi} • <em>{f.scientific}</em></div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:'1.4rem', fontWeight:800, color:scoreColor(f.probability), fontFamily:"'Syne',sans-serif" }}>{f.probability}%</div>
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)' }}>probability</div>
                </div>
              </div>
              {/* Probability bar */}
              <div className="prob-bar" style={{ marginBottom:10 }}>
                <div className="prob-fill" style={{ width:`${f.probability}%`, background:scoreColor(f.probability) }} />
              </div>
              <div className="grid-2">
                <div className="card2">
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:3 }}>📍 FISH DEPTH</div>
                  <div style={{ fontWeight:600, fontSize:'0.85rem' }}>{layerDesc(f.layer)}</div>
                </div>
                <div className="card2">
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:3 }}>⏰ BEST TIME</div>
                  <div style={{ fontWeight:600, fontSize:'0.85rem' }}>{f.peak_time}</div>
                </div>
                <div className="card2">
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:3 }}>🪱 TOP BAIT</div>
                  <div style={{ fontWeight:600, fontSize:'0.85rem', color:'var(--green)' }}>{f.best_bait}</div>
                </div>
                <div className="card2">
                  <div style={{ fontSize:'0.7rem', color:'var(--muted)', marginBottom:3 }}>⚖️ SIZE RANGE</div>
                  <div style={{ fontWeight:600, fontSize:'0.85rem' }}>{f.weight_range}</div>
                </div>
              </div>
              <div style={{ marginTop:10, padding:'8px 10px', background:'rgba(0,212,255,0.06)', borderRadius:8, borderLeft:'2px solid rgba(0,212,255,0.3)', fontSize:'0.82rem', lineHeight:1.6 }}>
                💡 {f.tip}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bait tab */}
      {!loading && tab === 'bait' && fish && (
        <div className="fade-in">
          <h3 style={{ marginBottom:16 }}>🪱 Bait & Technique Guide</h3>
          {fish.fish_predictions?.slice(0,4).map((f,i) => (
            <div key={i} className="card" style={{ marginBottom:12 }}>
              <div className="flex justify-between items-center" style={{ marginBottom:12 }}>
                <h4>{f.name} <span style={{ color:'var(--muted)', fontWeight:400, fontSize:'0.85rem' }}>({f.probability}% chance)</span></h4>
                <span className="badge badge-green">{f.technique?.split('—')[0]?.trim()}</span>
              </div>
              <div className="grid-2">
                <div>
                  <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.5px' }}>🌿 Natural Baits</div>
                  {f.all_baits?.map(b => (
                    <div key={b} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
                      <span style={{ color:'var(--green)', fontSize:'0.8rem' }}>✓</span>
                      <span style={{ fontSize:'0.85rem' }}>{b}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.5px' }}>⚙️ Setup</div>
                  <div style={{ fontSize:'0.85rem', marginBottom:4 }}>🪝 Hook: <strong>{f.hook_size}</strong></div>
                  <div style={{ fontSize:'0.85rem', marginBottom:4 }}>🎣 Line: <strong>{f.line}</strong></div>
                  {f.lure && <div style={{ fontSize:'0.85rem' }}>🎯 Lure: <strong>{f.lure}</strong></div>}
                </div>
              </div>
              <div style={{ marginTop:10, padding:'8px 10px', background:'var(--card2)', borderRadius:8, fontSize:'0.82rem' }}>
                🎣 <strong>Technique:</strong> {f.technique}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Timing tab */}
      {!loading && tab === 'timing' && fish?.timing && (
        <div className="fade-in">
          <h3 style={{ marginBottom:16 }}>⏰ Best Fishing Times Today</h3>
          {/* Current activity */}
          <div className="card" style={{ marginBottom:16, textAlign:'center', background:'rgba(0,255,136,0.05)', borderColor:'rgba(0,255,136,0.3)' }}>
            <div style={{ fontSize:'0.8rem', color:'var(--muted)', marginBottom:4 }}>CURRENT ACTIVITY LEVEL</div>
            <div style={{ fontSize:'2rem', fontWeight:800, fontFamily:"'Syne',sans-serif", color: fish.timing.current_activity==='Very High'?'#00ff88':fish.timing.current_activity==='High'?'#ffb020':'var(--muted)' }}>
              {fish.timing.current_activity}
            </div>
            <div style={{ fontSize:'0.82rem', color:'var(--muted)', marginTop:4 }}>Right now at this spot</div>
          </div>
          {/* Windows */}
          <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:16 }}>
            {fish.timing.best_windows?.map((w,i) => (
              <div key={i} className="card" style={{ borderLeft:`3px solid ${i===0?'#00ff88':'#ffb020'}` }}>
                <div className="flex items-center gap-3">
                  <span style={{ fontSize:'1.5rem' }}>{w.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600 }}>{w.time}</div>
                    <div style={{ fontSize:'0.8rem', color:'var(--muted)' }}>{w.label}</div>
                  </div>
                  <span className={`badge ${w.activity==='Very High'?'badge-green':'badge-amber'}`}>{w.activity}</span>
                </div>
              </div>
            ))}
          </div>
          {/* Tips */}
          <div className="grid-2">
            {[['🌙 Moon Phase', fish.timing.moon_tip], ['🌡️ Temperature', fish.timing.temperature_note]].map(([t,c]) => (
              <div key={t} className="card2">
                <div style={{ fontWeight:600, marginBottom:4, fontSize:'0.88rem' }}>{t}</div>
                <div style={{ fontSize:'0.82rem', color:'var(--muted)' }}>{c}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Water quality tab */}
      {tab === 'water' && (
        <div className="fade-in">
          <h3 style={{ marginBottom:8 }}>🌊 Water Quality Analyzer</h3>
          <p className="text-muted text-sm" style={{ marginBottom:16 }}>
            Observe the water carefully and answer these questions to get updated fish predictions:
          </p>
          <div className="grid-2" style={{ marginBottom:16 }}>
            {[
              ['color','🎨 Water Color',[['clear','Crystal Clear'],['light_green','Light Green'],['brown','Brown/Muddy'],['dark_green','Dark Green (algae)'],['grey','Grey'],['black','Black']]],
              ['turbidity','👁️ Visibility',[['crystal','Crystal (see bottom)'],['slight','Slightly Cloudy'],['muddy','Muddy'],['very_muddy','Very Muddy']]],
              ['smell','👃 Smell',[['none','No Smell'],['earthy','Earthy/Natural'],['fishy','Fishy Smell ✅'],['rotten','Rotten/Sulphur'],['sewage','Sewage ❌'],['chemical','Chemical ❌']]],
              ['foam','🫧 Foam',[['none','No Foam'],['natural','Natural White Foam'],['thick_white','Thick White Foam'],['colored','Colored Foam ❌']]],
              ['flow','🌊 Flow',[['fast','Fast Flowing'],['moderate','Moderate'],['slow','Slow Moving'],['stagnant','Stagnant']]],
              ['surroundings','🌿 Surroundings',[['forest','Forest/Jungle'],['rural','Rural/Village'],['agriculture','Agricultural Fields'],['urban','Urban/City'],['industrial','Industrial ❌']]],
            ].map(([k,lb,opts]) => (
              <div className="form-group" key={k}>
                <label className="form-label">{lb}</label>
                <select className="form-select" value={waterQ[k]} onChange={e=>setWaterQ({...waterQ,[k]:e.target.value})}>
                  {opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ width:'100%', padding:'10px' }} onClick={analyzeWater}>
            🔬 Analyze Water & Update Predictions
          </button>
          {wqResult && (
            <div className="card fade-in" style={{ marginTop:16, borderColor: wqResult.water_quality.score>=6?'rgba(0,255,136,0.3)':'rgba(255,61,90,0.3)' }}>
              <div style={{ display:'flex', gap:16, alignItems:'center', marginBottom:12 }}>
                <div style={{ fontSize:'2.5rem', fontWeight:800, color: wqResult.water_quality.score>=6?'var(--green)':'var(--danger)', fontFamily:"'Syne',sans-serif" }}>
                  {wqResult.water_quality.score}<span style={{ fontSize:'1rem', color:'var(--muted)' }}>/10</span>
                </div>
                <div>
                  <div style={{ fontWeight:700, fontSize:'1rem' }}>{wqResult.water_quality.verdict}</div>
                  <div style={{ fontSize:'0.82rem', color:'var(--muted)' }}>{wqResult.fishing_advice}</div>
                </div>
              </div>
              {[...wqResult.water_quality.positives, ...wqResult.water_quality.issues].map((item,i) => (
                <div key={i} style={{ fontSize:'0.85rem', marginBottom:4 }}>{item}</div>
              ))}
              <div style={{ marginTop:10 }}>
                <div style={{ fontSize:'0.75rem', color:'var(--muted)', marginBottom:6 }}>🪱 BEST BAIT FOR THESE CONDITIONS</div>
                <div className="flex gap-2 flex-wrap">
                  {wqResult.recommended_baits?.map(b => <span key={b} className="badge badge-green">{b}</span>)}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
