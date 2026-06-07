import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { locationAPI, weatherAPI, spotsAPI } from '../services/api';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const mkIcon = (em, sz = 26) => new L.DivIcon({
  html: `<div style="font-size:${sz}px;line-height:1;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.6))">${em}</div>`,
  className: '', iconSize: [sz, sz], iconAnchor: [sz/2, sz/2],
});

const TYPE_ICON = { river:'🏞️', lake:'🏊', pond:'💧', reservoir:'🌊', stream:'〰️', canal:'⛵', estuary:'🌿', backwater:'🌿', wetland:'🌾', sea:'🌊' };
const SCORE_COL = s => s >= 8 ? '#00ff88' : s >= 6 ? '#ffb020' : s >= 4 ? '#ff8c42' : '#ff3d5a';

const RESTRICTED = [
  { name:'Sundarbans Tiger Reserve', lat:21.9497, lng:88.9961, r:15000, reason:'Tiger Reserve — No fishing without permit' },
  { name:'Gulf of Mannar Marine NP', lat:9.15,   lng:79.10,   r:20000, reason:'Marine National Park — Fishing banned' },
  { name:'Jim Corbett Core Zone',    lat:29.53,   lng:78.90,   r:8000,  reason:'Tiger Reserve Core — Permit required' },
  { name:'Gir National Park',        lat:21.1239, lng:70.7984, r:12000, reason:'Lion Reserve — No fishing' },
  { name:'Periyar Tiger Reserve',    lat:9.46,    lng:77.16,   r:7000,  reason:'Tiger Reserve Core — No fishing' },
  { name:'Bhitarkanika NP',          lat:20.70,   lng:86.88,   r:8000,  reason:'National Park — Restricted' },
  { name:'Kaziranga NP',             lat:26.5775, lng:93.1711, r:10000, reason:'National Park — No fishing' },
  { name:'Vembanad Wetland Core',    lat:9.58,    lng:76.39,   r:3000,  reason:'Ramsar Core — Restricted' },
  { name:'Chilika WLS Core',         lat:19.7167, lng:85.3167, r:5000,  reason:'Sanctuary Core — Restricted' },
  { name:'Andaman Core Zones',       lat:12.00,   lng:92.85,   r:25000, reason:'Marine Park — No fishing entry' },
];

function MapFly({ center, zoom }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, zoom || 13, { duration: 1.6 }); }, [center]);
  return null;
}

function ClickPicker({ active, onPick }) {
  useMapEvents({ click: e => { if (active) onPick(e.latlng); } });
  return null;
}

function distKm(a1, o1, a2, o2) {
  const R = 6371, d1 = (a2-a1)*Math.PI/180, d2 = (o2-o1)*Math.PI/180;
  const a = Math.sin(d1/2)**2 + Math.cos(a1*Math.PI/180)*Math.cos(a2*Math.PI/180)*Math.sin(d2/2)**2;
  return R*2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export default function MapPage() {
  const navigate = useNavigate();
  const [userLoc, setUserLoc]   = useState(null);
  const [flyTo, setFlyTo]       = useState(null);
  const [radius, setRadius]     = useState(5000);
  const [waterBodies, setWater] = useState([]);
  const [communitySpots, setCS] = useState([]);
  const [weather, setWeather]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [loadingLoc, setLoadLoc]= useState(false);
  const [typeFilter, setTF]     = useState('all');
  const [showR, setShowR]       = useState(false);
  const [showShops, setShowShops]= useState(false);
  const [addMode, setAddMode]   = useState(false);
  const [newPin, setNewPin]     = useState(null);
  const [newForm, setNF]        = useState({ name:'', water_type:'river', fish_species:'', best_bait:'', best_time:'', state:'' });
  const [restrictions, setRest] = useState([]);

  useEffect(() => { detect(); loadCS(); }, []);

  const detect = () => {
    setLoadLoc(true);
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); setLoadLoc(false); return; }
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude: la, longitude: lo } = pos.coords;
        setUserLoc([la, lo]);
        setFlyTo({ c: [la, lo], z: 13 });
        setLoadLoc(false);
        toast.success('📍 Location detected!');
        checkRestricted(la, lo);
        await Promise.all([fetchWater(la, lo, radius), fetchWeather(la, lo)]);
      },
      () => { setLoadLoc(false); toast.error('Please allow location access in browser.'); },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const fetchWater = useCallback(async (la, lo, rad) => {
    setLoading(true);
    try {
      const res = await locationAPI.getWaterBodies(la, lo, rad);
      setWater(res.data.water_bodies || []);
      const n = res.data.total;
      if (n === 0) toast('No water bodies found. Increase radius.', { icon:'💧' });
      else toast.success(`🏞️ ${n} water bodies found!`);
    } catch {
      toast.error('Could not load water bodies. Check internet.');
    } finally { setLoading(false); }
  }, []);

  const fetchWeather = async (la, lo) => {
    try { const r = await weatherAPI.get(la, lo); setWeather(r.data); } catch {}
  };

  const loadCS = async () => {
    try { const r = await spotsAPI.getAll(); setCS(r.data || []); } catch {}
  };

  const checkRestricted = (la, lo) => {
    const near = RESTRICTED.filter(z => distKm(la, lo, z.lat, z.lng) < z.r / 1000 + 2);
    if (near.length) {
      setRest(near);
      toast.error(`⚠️ Near restricted zone: ${near[0].name}`, { duration: 8000 });
    }
  };

  const handleRadius = async v => {
    setRadius(v);
    if (userLoc) await fetchWater(userLoc[0], userLoc[1], v);
  };

  const goToSpot = spot => {
    navigate('/spot', { state: { spot, userLoc } });
  };

  const submitSpot = async () => {
    if (!newPin)       return toast.error('Click map to place spot first!');
    if (!newForm.name) return toast.error('Enter spot name!');
    try {
      await spotsAPI.create({ ...newForm, latitude: newPin.lat, longitude: newPin.lng, fish_species: newForm.fish_species.split(',').map(s=>s.trim()).filter(Boolean) });
      toast.success('✅ Spot added!');
      setAddMode(false); setNewPin(null);
      setNF({ name:'', water_type:'river', fish_species:'', best_bait:'', best_time:'', state:'' });
      loadCS();
    } catch { toast.error('Login required to add spots!'); }
  };

  const filtered = typeFilter === 'all' ? waterBodies : waterBodies.filter(w => w.type === typeFilter);
  const types = ['all','river','lake','pond','reservoir','stream','canal','estuary','backwater'];

  const BAIT_SHOPS = [
    { name:'Prayagraj Fishing Mart', lat:25.4358, lng:81.8463 },
    { name:'Bengal Angler Store',    lat:22.5726, lng:88.3639 },
    { name:'Kerala Angler Hub',      lat:9.9312,  lng:76.2673 },
    { name:'Mumbai Fishing Supplies',lat:19.076,  lng:72.8777 },
    { name:'Dehradun Fly Shop',      lat:30.3165, lng:78.0322 },
    { name:'Chennai Marine Tackle',  lat:13.0827, lng:80.2707 },
  ];

  return (
    <div className="page">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-2" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="page-title">🗺️ Fishing Map</h1>
          <p className="page-sub">Detects every water body near you • Click any spot for full fishing guide</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn btn-primary" onClick={detect} disabled={loadingLoc}>
            {loadingLoc ? <><span className="spinner spinner-primary" style={{width:14,height:14}}/> Locating...</> : '📍 My Location'}
          </button>
          <button className={`btn ${addMode ? 'btn-danger' : 'btn-outline'}`} onClick={() => setAddMode(!addMode)}>
            {addMode ? '❌ Cancel' : '+ Add Spot'}
          </button>
        </div>
      </div>

      {/* Weather strip */}
      {weather && (
        <div className="card flex items-center gap-3 flex-wrap fade-in" style={{ marginBottom: 12, padding: '10px 16px' }}>
          <div className="score-ring" style={{ width: 52, height: 52, borderColor: SCORE_COL(weather.fishing_score) }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: SCORE_COL(weather.fishing_score), fontFamily: "'Syne',sans-serif" }}>{weather.fishing_score}</span>
            <span style={{ fontSize: '0.5rem', color: 'var(--muted)' }}>/10</span>
          </div>
          {[['🌡️', weather.current?.temperature + '°C'], ['💨', weather.current?.wind_speed + ' km/h'], ['🌙', weather.moon_phase?.phase], ['📈', weather.current?.pressure + ' hPa']].map(([ic,vl]) => (
            <div key={ic} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{ic}</div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{vl}</div>
            </div>
          ))}
          <div style={{ flex: 1, fontSize: '0.8rem' }}>
            {weather.fishing_advice?.slice(0,2).map((a,i) => <div key={i}>{a}</div>)}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>⏰ {weather.best_fishing_hours?.[0]}</div>
        </div>
      )}

      {/* Restriction warnings */}
      {restrictions.map((z,i) => (
        <div key={i} className="warn-bar">⚠️ <strong>Restricted Zone Nearby:</strong> {z.name} — {z.reason}</div>
      ))}

      {/* Controls */}
      <div className="flex gap-2 flex-wrap items-center" style={{ marginBottom: 8 }}>
        {userLoc && (
          <div className="flex items-center gap-2" style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 10px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Radius:</span>
            <input type="range" min="1000" max="20000" step="500" value={radius}
              onChange={e => handleRadius(Number(e.target.value))} style={{ width: 90 }} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>{(radius/1000).toFixed(1)} km</span>
          </div>
        )}
        <button className={`btn btn-sm ${showR ? 'btn-danger' : 'btn-outline'}`} onClick={() => setShowR(!showR)}>🚫 Zones</button>
        <button className={`btn btn-sm ${showShops ? 'btn-green' : 'btn-outline'}`} onClick={() => setShowShops(!showShops)}>🏪 Bait Shops</button>
        {loading && <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }} className="pulse">⏳ Loading water bodies...</span>}
      </div>

      {/* Type filter */}
      <div className="flex gap-1 flex-wrap" style={{ marginBottom: 10 }}>
        {types.map(t => (
          <button key={t} className={`btn btn-sm ${typeFilter===t ? 'btn-outline active' : 'btn-outline'}`}
            style={{ textTransform: 'capitalize', padding: '3px 8px', fontSize: '0.73rem' }}
            onClick={() => setTF(t)}>
            {t === 'all' ? `All (${waterBodies.length})` : `${TYPE_ICON[t]||'💧'} ${t} (${waterBodies.filter(w=>w.type===t).length})`}
          </button>
        ))}
      </div>

      {/* Add spot form */}
      {addMode && (
        <div className="card fade-in" style={{ marginBottom: 12, borderColor: 'var(--primary)' }}>
          <p style={{ color: 'var(--primary)', marginBottom: 10, fontSize: '0.88rem' }}>📌 Click on map to place, then fill:</p>
          {newPin && <p style={{ color: 'var(--green)', marginBottom: 8, fontSize: '0.8rem' }}>✅ {newPin.lat.toFixed(5)}, {newPin.lng.toFixed(5)}</p>}
          <div className="grid-2">
            {[['Spot Name *','text','name','e.g. Yamuna Ghat'], ['Water Type','select','water_type'], ['Fish (comma separated)','text','fish_species','Rohu, Catla'], ['Best Bait','text','best_bait','Earthworms'], ['Best Time','text','best_time','5AM–8AM'], ['State','text','state','Maharashtra']].map(([lb,ty,k,ph]) => (
              <div className="form-group" key={k} style={{ marginBottom: 8 }}>
                <label className="form-label">{lb}</label>
                {ty === 'select' ? (
                  <select className="form-select" value={newForm[k]} onChange={e=>setNF({...newForm,[k]:e.target.value})}>
                    {['river','pond','lake','reservoir','estuary','sea','backwater','hill_stream'].map(o=><option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input className="form-input" placeholder={ph||''} value={newForm[k]} onChange={e=>setNF({...newForm,[k]:e.target.value})} />
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={submitSpot}>✅ Submit</button>
            <button className="btn btn-outline" onClick={() => {setAddMode(false);setNewPin(null);}}>Cancel</button>
          </div>
        </div>
      )}

      {/* MAP */}
      <div className="map-container" style={{ height: 520, marginBottom: 20 }}>
        <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='© <a href="https://openstreetmap.org">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {flyTo && <MapFly center={flyTo.c} zoom={flyTo.z} />}
          <ClickPicker active={addMode} onPick={setNewPin} />

          {/* User */}
          {userLoc && <>
            <Marker position={userLoc} icon={mkIcon('📍', 30)}>
              <Popup><strong>📍 You are here</strong></Popup>
            </Marker>
            <Circle center={userLoc} radius={radius}
              pathOptions={{ color:'#00d4ff', fillColor:'#00d4ff', fillOpacity:0.04, dashArray:'6 3', weight:1 }} />
          </>}

          {/* New pin */}
          {newPin && <Marker position={newPin} icon={mkIcon('📌',30)}><Popup>New spot location</Popup></Marker>}

          {/* OSM water bodies */}
          {filtered.map(wb => (
            <Marker key={wb.id} position={[wb.lat, wb.lng]}
              icon={mkIcon(TYPE_ICON[wb.type] || '💧', 26)}
              eventHandlers={{ click: () => goToSpot(wb) }}>
              <Popup maxWidth={260}>
                <div style={{ fontFamily: 'DM Sans,sans-serif' }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{wb.emoji} {wb.name}</div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>{wb.label} • {wb.distance_km} km away</div>
                  <div style={{ fontSize: 12, marginBottom: 3 }}>🐟 {wb.fish_types?.slice(0,3).join(', ')}</div>
                  <div style={{ fontSize: 12, marginBottom: 3 }}>🪱 {wb.best_baits?.[0]}</div>
                  <div style={{ fontSize: 12, marginBottom: 8 }}>⏰ {wb.best_time}</div>
                  <div style={{ display:'flex', gap:6, alignItems:'center', marginBottom:8 }}>
                    <span style={{ fontSize:11, fontWeight:700, color: SCORE_COL(wb.fishing_score) }}>Score: {wb.fishing_score}/10</span>
                  </div>
                  <div style={{ display:'flex', gap:6 }}>
                    <button onClick={() => goToSpot(wb)}
                      style={{ background:'#00d4ff', color:'#000', border:'none', borderRadius:6, padding:'5px 10px', fontSize:11, cursor:'pointer', fontWeight:700 }}>
                      🧠 Full Fishing Guide
                    </button>
                    <a href={wb.google_maps_link} target="_blank" rel="noopener noreferrer"
                      style={{ background:'transparent', color:'#00d4ff', border:'1px solid #00d4ff', borderRadius:6, padding:'5px 10px', fontSize:11, textDecoration:'none' }}>
                      🗺️ Maps
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Community spots */}
          {communitySpots.map(s => (
            <Marker key={s.id} position={[s.latitude, s.longitude]} icon={mkIcon('🎣', 26)}
              eventHandlers={{ click: () => goToSpot({ id:s.id, name:s.name, type:s.water_type, lat:s.latitude, lng:s.longitude, label:s.water_type, emoji:'🎣', fish_types:s.fish_species||[], best_baits:s.best_bait?[s.best_bait]:[], best_time:s.best_time, fishing_score:7, google_maps_link:`https://maps.google.com?q=${s.latitude},${s.longitude}`, source:'community', upvotes:s.upvotes, description:s.description }) }}>
              <Popup maxWidth={240}>
                <div style={{ fontFamily:'DM Sans,sans-serif' }}>
                  <div style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>🎣 {s.name}</div>
                  <div style={{ fontSize:11, color:'#64748b', marginBottom:6 }}>{s.water_type} • {s.state} • 👍 {s.upvotes||0}</div>
                  {s.fish_species?.length>0 && <div style={{ fontSize:12, marginBottom:3 }}>🐟 {s.fish_species.join(', ')}</div>}
                  {s.best_bait && <div style={{ fontSize:12 }}>🪱 {s.best_bait}</div>}
                  {s.is_verified && <div style={{ fontSize:11, color:'#00ff88', marginTop:4 }}>✅ Verified</div>}
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Restricted zones */}
          {showR && RESTRICTED.map((z,i) => (
            <React.Fragment key={i}>
              <Circle center={[z.lat,z.lng]} radius={z.r} pathOptions={{ color:'#ff3d5a', fillColor:'#ff3d5a', fillOpacity:0.1, weight:1 }} />
              <Marker position={[z.lat,z.lng]} icon={mkIcon('🚫',22)}>
                <Popup><strong style={{ color:'#ff3d5a' }}>🚫 {z.name}</strong><br/><small>{z.reason}</small></Popup>
              </Marker>
            </React.Fragment>
          ))}

          {/* Bait shops */}
          {showShops && BAIT_SHOPS.map((s,i) => (
            <Marker key={i} position={[s.lat,s.lng]} icon={mkIcon('🏪',22)}>
              <Popup><strong>🏪 {s.name}</strong></Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Legend */}
      <div className="flex gap-3 flex-wrap text-xs text-muted" style={{ marginBottom: 24 }}>
        <span>🏞️ River</span><span>🏊 Lake</span><span>💧 Pond</span><span>🌊 Reservoir</span>
        <span>〰️ Stream</span><span>🎣 Community spot</span><span>📍 You</span>
        <span>🚫 Restricted</span><span>🏪 Bait shop</span>
        <span style={{ marginLeft:'auto' }}>{filtered.length} water bodies shown</span>
      </div>

      {/* Nearby list */}
      {filtered.length > 0 && (
        <>
          <h2 style={{ marginBottom: 12 }}>🏞️ Water Bodies Near You</h2>
          <div className="grid-2">
            {filtered.slice(0, 10).map(wb => (
              <div key={wb.id} className="card fade-in"
                style={{ cursor:'pointer', borderLeft:`3px solid ${SCORE_COL(wb.fishing_score)}`, transition:'all 0.18s' }}
                onClick={() => goToSpot(wb)}
                onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--primary)';e.currentTarget.style.transform='translateY(-2px)';}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=SCORE_COL(wb.fishing_score);e.currentTarget.style.transform='translateY(0)';}}>
                <div className="flex justify-between items-center" style={{ marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight:600 }}>{wb.emoji} {wb.name}</div>
                    <div style={{ fontSize:'0.75rem', color:'var(--muted)', textTransform:'capitalize' }}>{wb.label}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ color:'var(--primary)', fontWeight:700 }}>{wb.distance_km} km</div>
                    <div style={{ fontSize:'0.7rem', color: SCORE_COL(wb.fishing_score), fontWeight:600 }}>Score {wb.fishing_score}/10</div>
                  </div>
                </div>
                <div style={{ fontSize:'0.8rem', marginBottom:3 }}>🐟 {wb.fish_types?.slice(0,3).join(', ')}</div>
                <div style={{ fontSize:'0.8rem', marginBottom:3 }}>🪱 {wb.best_baits?.[0]}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--muted)' }}>⏰ {wb.best_time}</div>
                <div style={{ fontSize:'0.72rem', color:'var(--primary)', marginTop:6 }}>👆 Tap for full fishing guide →</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Empty state */}
      {!loading && waterBodies.length === 0 && userLoc && (
        <div className="card" style={{ textAlign:'center', padding:'2.5rem' }}>
          <div style={{ fontSize:'3rem', marginBottom:12 }}>💧</div>
          <h3 style={{ marginBottom:8 }}>No water bodies found</h3>
          <p className="text-muted" style={{ marginBottom:20 }}>Try increasing the search radius above</p>
          <button className="btn btn-primary" onClick={() => handleRadius(Math.min(radius+3000, 20000))}>
            Increase to {((radius+3000)/1000).toFixed(0)}km
          </button>
        </div>
      )}

      {/* No location */}
      {!userLoc && !loadingLoc && (
        <div className="card" style={{ textAlign:'center', padding:'3rem' }}>
          <div style={{ fontSize:'4rem', marginBottom:16 }}>📍</div>
          <h2 style={{ marginBottom:8 }}>Allow Location Access</h2>
          <p className="text-muted" style={{ marginBottom:20 }}>FishSense needs your GPS to find real fishing spots near you</p>
          <button className="btn btn-primary btn-lg" onClick={detect}>📍 Detect My Location</button>
        </div>
      )}
    </div>
  );
}
