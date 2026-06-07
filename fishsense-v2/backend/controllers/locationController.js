const axios = require('axios');

const WATER_TYPE_META = {
  river:      { label: 'River',      emoji: '🏞️', fishing_score: 8, fish_types: ['Rohu','Catla','Mahseer','Catfish','Hilsa','GoonchCatfish'] },
  lake:       { label: 'Lake',       emoji: '🏊', fishing_score: 7, fish_types: ['Rohu','Catla','Tilapia','Snakehead','Catfish'] },
  pond:       { label: 'Pond',       emoji: '💧', fishing_score: 6, fish_types: ['Rohu','Catla','Tilapia','ClimbingPerch','Catfish'] },
  reservoir:  { label: 'Reservoir',  emoji: '🌊', fishing_score: 7, fish_types: ['Rohu','Catla','Mrigal','Mahseer','Catfish'] },
  stream:     { label: 'Stream',     emoji: '〰️', fishing_score: 5, fish_types: ['Small barbs','Loaches','ClimbingPerch'] },
  canal:      { label: 'Canal',      emoji: '⛵', fishing_score: 5, fish_types: ['Rohu','Catla','Tilapia'] },
  estuary:    { label: 'Estuary',    emoji: '🌿', fishing_score: 8, fish_types: ['Hilsa','Barramundi','Mullet','PearlSpot'] },
  backwater:  { label: 'Backwater',  emoji: '🌿', fishing_score: 8, fish_types: ['PearlSpot','Barramundi','Snakehead'] },
  wetland:    { label: 'Wetland',    emoji: '🌾', fishing_score: 6, fish_types: ['Snakehead','ClimbingPerch','Catfish'] },
  sea:        { label: 'Sea/Coastal',emoji: '🌊', fishing_score: 7, fish_types: ['Mackerel','SeerFish','Barramundi'] },
};

// Detect water type from OSM tags
function detectWaterType(tags) {
  const w  = tags.water     || '';
  const ww = tags.waterway  || '';
  const n  = tags.natural   || '';
  const lu = tags.landuse   || '';

  if (ww === 'river' || w === 'river') return 'river';
  if (ww === 'stream')                 return 'stream';
  if (ww === 'canal')                  return 'canal';
  if (lu === 'reservoir' || w === 'reservoir') return 'reservoir';
  if (w === 'lake' || n === 'water')   return 'lake';
  if (w === 'pond')                    return 'pond';
  if (w === 'oxbow')                   return 'river';
  if (n === 'wetland')                 return 'wetland';
  if (tags.tidal === 'yes' || w === 'tidal') return 'estuary';
  return 'pond'; // default
}

// Get best baits based on water type
function getBaitsForWaterType(type) {
  const baitMap = {
    river:     ['Rice balls','Mustard cake','Earthworms','Ragi balls'],
    lake:      ['Earthworms','Bread dough','Rice balls','Corn'],
    pond:      ['Bread','Corn','Earthworms','Rice flour dough'],
    reservoir: ['Rice balls','Mustard cake','Live bait'],
    stream:    ['Earthworms','River insects','Small worms'],
    canal:     ['Rice balls','Earthworms'],
    estuary:   ['Shrimp','Small fish','Silver lure'],
    backwater: ['Shrimp','Bread','Small shrimp'],
    sea:       ['Sabiki rig','Shrimp','Squid strip'],
    wetland:   ['Earthworms','Termite','Live frog'],
  };
  return baitMap[type] || ['Earthworms','Rice balls','Bread'];
}

// Get best time for water type
function getBestTimeForType(type) {
  const timeMap = {
    river:     'Early morning 5AM–8AM',
    lake:      'Dawn 5AM–8AM and Evening 5PM–7PM',
    pond:      'Morning 6AM–10AM',
    reservoir: 'Early morning and evening',
    stream:    'Any time — morning preferred',
    canal:     'Morning and evening',
    estuary:   'Morning 6AM–10AM',
    backwater: 'Morning 6AM–10AM',
    sea:       'Early morning 5AM–8AM',
    wetland:   'Morning 6AM–9AM',
  };
  return timeMap[type] || 'Early morning 5AM–8AM';
}

// ─── MAIN: Fetch water bodies from Overpass API ───────────────────────────────
exports.getNearbyWaterBodies = async (req, res) => {
  const { lat, lng, radius = 5000 } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

  const r = Math.min(Math.max(Number(radius), 500), 25000);
  const la = parseFloat(lat), lo = parseFloat(lng);

  // Overpass QL — queries ALL water body types
  const query = `
[out:json][timeout:30];
(
  way["natural"="water"](around:${r},${la},${lo});
  way["waterway"="river"](around:${r},${la},${lo});
  way["waterway"="stream"](around:${r},${la},${lo});
  way["waterway"="canal"](around:${r},${la},${lo});
  relation["natural"="water"](around:${r},${la},${lo});
  node["natural"="water"](around:${r},${la},${lo});
  way["landuse"="reservoir"](around:${r},${la},${lo});
  way["water"="lake"](around:${r},${la},${lo});
  way["water"="pond"](around:${r},${la},${lo});
  way["water"="reservoir"](around:${r},${la},${lo});
  way["water"="river"](around:${r},${la},${lo});
  way["water"="oxbow"](around:${r},${la},${lo});
  way["natural"="wetland"](around:${r},${la},${lo});
  way["tidal"="yes"](around:${r},${la},${lo});
  node["amenity"="water_point"](around:${r},${la},${lo});
);
out center tags;
  `.trim();

  try {
    const response = await axios.post(
      'https://overpass-api.de/api/interpreter',
      `data=${encodeURIComponent(query)}`,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 30000 }
    );

    const elements = response.data.elements || [];
    const seen = new Set();
    const waterBodies = [];

    elements.forEach(el => {
      let elLat, elLng;
      if (el.type === 'node') { elLat = el.lat; elLng = el.lon; }
      else if (el.center) { elLat = el.center.lat; elLng = el.center.lon; }
      else return;
      if (!elLat || !elLng) return;

      // Deduplicate nearby points (within ~100m)
      const key = `${Math.round(elLat * 1000)}_${Math.round(elLng * 1000)}`;
      if (seen.has(key)) return;
      seen.add(key);

      const tags = el.tags || {};
      const type = detectWaterType(tags);

      // Skip tiny unnamed drains
      if (tags.waterway === 'drain' && !tags.name) return;
      if (tags.waterway === 'ditch' && !tags.name) return;

      const name = tags.name || tags['name:en'] || tags['name:hi'] ||
        `${WATER_TYPE_META[type]?.label || 'Water'} near ${la.toFixed(3)},${lo.toFixed(3)}`;

      const dist = getDistKm(la, lo, elLat, elLng);
      const meta = WATER_TYPE_META[type] || WATER_TYPE_META.pond;

      waterBodies.push({
        id:            `osm_${el.id}`,
        osm_id:        el.id,
        name,
        type,
        label:         meta.label,
        emoji:         meta.emoji,
        lat:           elLat,
        lng:           elLng,
        distance_km:   Math.round(dist * 10) / 10,
        fishing_score: meta.fishing_score,
        fish_types:    meta.fish_types,
        best_baits:    getBaitsForWaterType(type),
        best_time:     getBestTimeForType(type),
        google_maps_link: `https://www.google.com/maps?q=${elLat},${elLng}`,
        osm_tags:      tags,
        source:        'OpenStreetMap',
      });
    });

    // Sort by distance
    waterBodies.sort((a, b) => a.distance_km - b.distance_km);

    res.json({
      total:       waterBodies.length,
      radius_km:   r / 1000,
      center:      { lat: la, lng: lo },
      water_bodies: waterBodies,
    });
  } catch (err) {
    console.error('Overpass API error:', err.message);
    res.status(503).json({ error: 'Could not fetch water bodies. Please try again.', detail: err.message });
  }
};

// ─── Get spot details ─────────────────────────────────────────────────────────
exports.getSpotDetails = async (req, res) => {
  const { lat, lng, water_type, name } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

  const type = water_type || 'pond';
  const meta = WATER_TYPE_META[type] || WATER_TYPE_META.pond;

  res.json({
    name: name || `${meta.label}`,
    type, label: meta.label, emoji: meta.emoji,
    coordinates: { lat: parseFloat(lat), lng: parseFloat(lng) },
    google_maps_link: `https://www.google.com/maps?q=${lat},${lng}`,
    directions_link: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    fishing_score: meta.fishing_score,
    likely_fish: meta.fish_types,
    best_baits: getBaitsForWaterType(type),
    best_time: getBestTimeForType(type),
  });
};

function getDistKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
