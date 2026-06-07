/**
 * FishSense AI — Fish Intelligence Engine v2.0
 * Dynamic fish prediction based on location, season, weather, water conditions
 * NO HARDCODING — everything computed from inputs
 */

// ─── Complete Indian Fish Database ──────────────────────────────────────────
const FISH_DB = {
  Rohu: {
    hindi: 'रोहू', scientific: 'Labeo rohita',
    water: ['river','pond','lake','reservoir'],
    layer: 'mid', temp_range: [18,32], seasons: ['winter','post_monsoon','summer'],
    water_conditions: ['clear','slightly_muddy'],
    baits: { natural: ['Boiled rice balls','Mustard cake (atta gola)','Bread dough','Chickpea paste'], artificial: ['Soft dough bait'] },
    hook: '6-8', line: '6-8 lb', technique: 'Float fishing — mid water',
    peak_hours: [5,6,7,17,18,19], active_pressure: 'high',
    weight_range: '0.5–20 kg', regions: ['all'],
    tip: 'Cast near vegetation edges. Fish move to shallows at dawn.',
  },
  Catla: {
    hindi: 'कतला', scientific: 'Catla catla',
    water: ['river','pond','lake','reservoir'],
    layer: 'surface', temp_range: [20,34], seasons: ['monsoon','post_monsoon','winter'],
    water_conditions: ['clear','green_algae'],
    baits: { natural: ['Stale bread crust','Boiled potato','Corn (2–3 grains)','Banana flower'], artificial: ['Floating pellet'] },
    hook: '4-6', line: '8-10 lb', technique: 'Surface float fishing',
    peak_hours: [6,7,8,9,16,17], active_pressure: 'any',
    weight_range: '0.5–30 kg', regions: ['all'],
    tip: 'Look for fish jumping at surface — Catla feeds there.',
  },
  Mrigal: {
    hindi: 'मृगाल', scientific: 'Cirrhinus cirrhosus',
    water: ['river','pond','lake'],
    layer: 'bottom', temp_range: [16,30], seasons: ['winter','post_monsoon'],
    water_conditions: ['muddy','slightly_muddy','clear'],
    baits: { natural: ['Rice bran paste','Sesame cake','Mustard cake','Tamarind paste ball'], artificial: [] },
    hook: '10-12', line: '4-6 lb', technique: 'Bottom fishing — very light lead',
    peak_hours: [4,5,6], active_pressure: 'any',
    weight_range: '0.3–8 kg', regions: ['all'],
    tip: 'Best at dawn before sunrise. Use small paste baits near muddy bottom.',
  },
  Mahseer: {
    hindi: 'महाशीर', scientific: 'Tor putitora',
    water: ['river','hill_stream'],
    layer: 'mid', temp_range: [12,24], seasons: ['winter','post_monsoon','summer'],
    water_conditions: ['clear'],
    baits: { natural: ['Ragi balls','Live small fish','Shrimp','River insects'], artificial: ['Inline spinner','Spoon lure (gold)','Ragi paste'] },
    hook: '1/0-2/0', line: '20-30 lb', technique: 'Lure or fly fishing near rapids',
    peak_hours: [5,6,7,8], active_pressure: 'high',
    weight_range: '0.5–45 kg', regions: ['uttarakhand','himachal','karnataka','assam','kerala'],
    tip: 'ENDANGERED — please catch & release. Fish near rocky outcrops and rapids.',
  },
  Snakehead: {
    hindi: 'शोल/सौर', scientific: 'Channa marulius',
    water: ['pond','river','swamp','backwater'],
    layer: 'surface', temp_range: [24,36], seasons: ['monsoon','post_monsoon'],
    water_conditions: ['muddy','slightly_muddy','green_algae'],
    baits: { natural: ['Live frog','Live small fish'], artificial: ['Rubber frog lure','Surface popper','Weedless frog'] },
    hook: '2/0-3/0', line: '20-30 lb braid', technique: 'Surface lure near vegetation — twitch and pause',
    peak_hours: [5,6,7,18,19], active_pressure: 'low',
    weight_range: '0.5–20 kg', regions: ['all'],
    tip: 'Cast near lily pads and water hyacinth. Pause lure for 3 seconds after each twitch.',
  },
  Catfish: {
    hindi: 'बोआल/सिंघाड़ा', scientific: 'Wallago attu / Sperata seenghala',
    water: ['river','pond','lake','reservoir'],
    layer: 'bottom', temp_range: [20,36], seasons: ['summer','monsoon'],
    water_conditions: ['muddy','slightly_muddy','low_oxygen'],
    baits: { natural: ['Country chicken liver (aged 12h)','Live small fish','Chicken intestine','Cut fish'], artificial: [] },
    hook: '3/0-5/0', line: '30-40 lb', technique: 'Bottom fishing at night — anchor setup',
    peak_hours: [21,22,23,0,1,2,3], active_pressure: 'any',
    weight_range: '1–40 kg', regions: ['all'],
    tip: 'Night fishing only. Aged smelly bait works best. Fish near submerged logs.',
  },
  Hilsa: {
    hindi: 'हिल्सा/इलिश', scientific: 'Tenualosa ilisha',
    water: ['river','estuary'],
    layer: 'mid', temp_range: [24,32], seasons: ['monsoon'],
    water_conditions: ['slightly_muddy','clear'],
    baits: { natural: ['Silver shrimp','Hilsa oil cotton ball (Bengali secret)'], artificial: ['Silver spoon lure','Shiny spinner'] },
    hook: '4-6', line: '8-10 lb', technique: 'Cast silver lure across monsoon current',
    peak_hours: [6,7,8,17,18], active_pressure: 'low',
    weight_range: '0.3–3 kg', regions: ['west_bengal','odisha','andhra'],
    tip: 'Only available during monsoon migration. Pulasa in Godavari July–September.',
  },
  Tilapia: {
    hindi: 'तिलापिया', scientific: 'Oreochromis niloticus',
    water: ['pond','lake','reservoir','river'],
    layer: 'mid', temp_range: [22,36], seasons: ['all'],
    water_conditions: ['clear','slightly_muddy','green_algae','low_oxygen'],
    baits: { natural: ['Bread','Corn','Earthworms','Rice flour dough','Banana flower'], artificial: ['Small rubber grub'] },
    hook: '8-10', line: '4-6 lb', technique: 'Light float fishing — any depth',
    peak_hours: [7,8,9,16,17,18], active_pressure: 'any',
    weight_range: '0.1–3 kg', regions: ['all'],
    tip: 'Great beginner fish. Very forgiving — will bite most baits. Found everywhere.',
  },
  PearlSpot: {
    hindi: 'करीमीन', scientific: 'Etroplus suratensis',
    water: ['backwater','estuary','pond'],
    layer: 'mid', temp_range: [22,32], seasons: ['winter','post_monsoon'],
    water_conditions: ['clear','slightly_muddy'],
    baits: { natural: ['Bread','Small shrimp','Earthworms','Coconut cake'], artificial: [] },
    hook: '10-12', line: '4-6 lb', technique: 'Float fishing near vegetation in backwaters',
    peak_hours: [6,7,8,9], active_pressure: 'any',
    weight_range: '0.1–1.5 kg', regions: ['kerala','tamil_nadu','karnataka'],
    tip: 'State fish of Kerala. Found in backwaters and brackish ponds. Premium eating fish.',
  },
  Mackerel: {
    hindi: 'बांगड़ा', scientific: 'Rastrelliger kanagurta',
    water: ['sea','coastal'],
    layer: 'surface', temp_range: [24,32], seasons: ['monsoon','post_monsoon','winter'],
    water_conditions: ['clear'],
    baits: { natural: ['Small shrimp','Anchovy pieces'], artificial: ['Sabiki rig','Feather jig','Small chrome lure'] },
    hook: '8-10', line: '8-10 lb', technique: 'Sabiki rig jigging from jetty or rocks',
    peak_hours: [5,6,7,17,18,19], active_pressure: 'any',
    weight_range: '0.1–0.5 kg', regions: ['kerala','karnataka','goa','maharashtra','tamil_nadu'],
    tip: 'Schools in millions. Sabiki rig drops 5–10m for multiple fish per cast.',
  },
  SeerFish: {
    hindi: 'सुरमाई/वंजरम', scientific: 'Scomberomorus commerson',
    water: ['sea'],
    layer: 'mid', temp_range: [22,30], seasons: ['winter','post_monsoon'],
    water_conditions: ['clear'],
    baits: { natural: ['Live small fish','Squid strip'], artificial: ['Trolling lure','Konahead 8 inch','Feather jig'] },
    hook: '2/0-4/0', line: '30-50 lb', technique: 'Trolling from boat at 5–7 knots',
    peak_hours: [5,6,7], active_pressure: 'any',
    weight_range: '1–45 kg', regions: ['kerala','karnataka','goa','maharashtra','tamil_nadu','gujarat'],
    tip: 'King of Indian sea fish. Requires boat. Best Nov–Feb along west coast.',
  },
  GiantTrevally: {
    hindi: 'मालाबार ट्रेवेली', scientific: 'Caranx ignobilis',
    water: ['sea','reef'],
    layer: 'mid', temp_range: [24,32], seasons: ['winter'],
    water_conditions: ['clear'],
    baits: { natural: ['Live fish'], artificial: ['Large GT popper','Konahead lure','Large jig'] },
    hook: '5/0-8/0', line: '60-80 lb braid', technique: 'Heavy GT popper fishing at reef',
    peak_hours: [5,6,17,18,19], active_pressure: 'any',
    weight_range: '2–80 kg', regions: ['andaman','lakshadweep'],
    tip: 'World-class sport fishing in Andaman. Very powerful — heavy tackle essential.',
  },
  Barramundi: {
    hindi: 'भेटकी/चोनक', scientific: 'Lates calcarifer',
    water: ['estuary','backwater','river'],
    layer: 'mid', temp_range: [22,32], seasons: ['post_monsoon','winter'],
    water_conditions: ['slightly_muddy','clear'],
    baits: { natural: ['Live small fish','Fresh prawn'], artificial: ['Crankbait','Surface popper','Jig paddle tail'] },
    hook: '1/0-3/0', line: '15-25 lb', technique: 'Lure fishing near mangrove roots',
    peak_hours: [5,6,7,18,19], active_pressure: 'any',
    weight_range: '0.5–30 kg', regions: ['west_bengal','odisha','andhra','tamil_nadu','kerala','goa'],
    tip: 'Cast crankbait near mangrove root gaps. Pause and twitch slow retrieve.',
  },
  GoonchCatfish: {
    hindi: 'गुंच', scientific: 'Bagarius yarrelli',
    water: ['river','hill_stream'],
    layer: 'bottom', temp_range: [15,28], seasons: ['post_monsoon','winter'],
    water_conditions: ['clear','slightly_muddy'],
    baits: { natural: ['Aged chicken liver','Live small fish','Cut fish'], artificial: [] },
    hook: '4/0-6/0', line: '50-80 lb', technique: 'Night anchor fishing near deep rocky pool',
    peak_hours: [21,22,23,0,1], active_pressure: 'any',
    weight_range: '2–70 kg', regions: ['uttarakhand','himachal','assam'],
    tip: 'Largest catfish in India. Found in Himalayan rivers. Strictly night fishing.',
  },
  ClimbingPerch: {
    hindi: 'कोई', scientific: 'Anabas testudineus',
    water: ['pond','swamp','rice_field'],
    layer: 'surface', temp_range: [24,36], seasons: ['monsoon','post_monsoon'],
    water_conditions: ['muddy','green_algae','low_oxygen'],
    baits: { natural: ['Earthworms','Termite mound','Small insects'], artificial: [] },
    hook: '8-10', line: '4-6 lb', technique: 'Light tackle near vegetation edges',
    peak_hours: [6,7,8,17,18], active_pressure: 'any',
    weight_range: '0.05–0.5 kg', regions: ['west_bengal','assam','odisha','kerala'],
    tip: 'Can breathe air and walk on land. Found in any shallow water body after rain.',
  },
};

// ─── Season detection ────────────────────────────────────────────────────────
function getSeason(month) {
  if ([3,4,5].includes(month)) return 'summer';
  if ([6,7,8,9].includes(month)) return 'monsoon';
  if ([10,11].includes(month)) return 'post_monsoon';
  return 'winter';
}

// ─── Activity score based on time ────────────────────────────────────────────
function getTimeScore(hour, peakHours) {
  if (peakHours.includes(hour)) return 1.0;
  if (peakHours.some(h => Math.abs(h - hour) <= 1)) return 0.7;
  if (hour >= 10 && hour <= 15) return 0.2;
  return 0.4;
}

// ─── Water condition classifier ───────────────────────────────────────────────
function classifyWater(color, turbidity, smell, foam, flow) {
  if (color === 'black' || smell === 'chemical' || smell === 'sewage') return 'polluted';
  if (color === 'dark_green' || foam === 'colored') return 'polluted';
  if (turbidity === 'very_muddy' || color === 'grey') return 'low_oxygen';
  if (turbidity === 'muddy' || color === 'brown') return 'muddy';
  if (color === 'dark_green' || foam === 'thick') return 'green_algae';
  if (turbidity === 'slight' || color === 'light_green') return 'slightly_muddy';
  return 'clear';
}

// ─── MAIN: Predict fish for a given spot ─────────────────────────────────────
function predictFish({ waterType, waterCondition, temperature, hour, month, region, depth }) {
  const season = getSeason(month);
  const results = [];

  for (const [name, fish] of Object.entries(FISH_DB)) {
    // Water type check
    if (!fish.water.includes(waterType)) continue;

    // Pollution check
    if (waterCondition === 'polluted') {
      if (!['Catfish','Tilapia','Snakehead','ClimbingPerch'].includes(name)) continue;
    }

    // Season check
    if (!fish.seasons.includes(season) && !fish.seasons.includes('all')) {
      continue;
    }

    // Water condition check
    if (!fish.water_conditions.includes(waterCondition) && !fish.water_conditions.includes('slightly_muddy')) {
      continue;
    }

    // Temperature check
    const [minT, maxT] = fish.temp_range;
    if (temperature < minT - 3 || temperature > maxT + 3) continue;

    // Region check (skip region-specific fish if wrong region)
    if (!fish.regions.includes('all') && region) {
      const regionMatch = fish.regions.some(r => region.toLowerCase().includes(r));
      if (!regionMatch) continue;
    }

    // Calculate probability
    let prob = 50;

    // Time of day
    prob += Math.round(getTimeScore(hour, fish.peak_hours) * 30);

    // Temperature bonus
    const tempMid = (minT + maxT) / 2;
    const tempScore = 1 - Math.abs(temperature - tempMid) / ((maxT - minT) / 2 + 5);
    prob += Math.round(tempScore * 15);

    // Season peak bonus
    if (season === fish.seasons[0]) prob += 10;

    // Water condition perfect match bonus
    if (fish.water_conditions[0] === waterCondition) prob += 10;

    // Depth inference
    if (depth === 'shallow' && fish.layer === 'surface') prob += 5;
    if (depth === 'deep'    && fish.layer === 'bottom')  prob += 5;

    prob = Math.min(95, Math.max(15, prob));

    results.push({
      name,
      hindi: fish.hindi,
      scientific: fish.scientific,
      probability: prob,
      layer: fish.layer,
      baits: fish.baits,
      hook: fish.hook,
      line: fish.line,
      technique: fish.technique,
      tip: fish.tip,
      weight_range: fish.weight_range,
      peak_hours: fish.peak_hours.filter(h => h >= 0 && h <= 23).slice(0, 4).map(h =>
        h === 0 ? '12AM' : h < 12 ? `${h}AM` : h === 12 ? '12PM' : `${h-12}PM`
      ).join(', '),
    });
  }

  // Sort by probability
  return results.sort((a, b) => b.probability - a.probability).slice(0, 6);
}

// ─── Best time prediction ─────────────────────────────────────────────────────
function predictBestTime(waterType, fishList, temperature, moonPhase) {
  const allPeaks = fishList.flatMap(f => FISH_DB[f.name]?.peak_hours || []);
  const hourCounts = {};
  allPeaks.forEach(h => { hourCounts[h] = (hourCounts[h] || 0) + 1; });

  const bestHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  const windows = [];
  if (hourCounts[5] || hourCounts[6]) windows.push({ time: '5AM – 7AM', label: 'Dawn feeding window', activity: 'Very High', icon: '🌅' });
  if (hourCounts[17] || hourCounts[18]) windows.push({ time: '5PM – 7PM', label: 'Evening feeding window', activity: 'High', icon: '🌇' });
  if (allPeaks.some(h => h >= 20)) windows.push({ time: '9PM – 3AM', label: 'Night predator window', activity: 'High', icon: '🌙' });

  if (windows.length === 0) windows.push({ time: 'Early morning', label: 'General feeding time', activity: 'Medium', icon: '⏰' });

  const current = new Date().getHours();
  let currentActivity = 'Low';
  const currentCount = hourCounts[current] || 0;
  if (currentCount >= 3) currentActivity = 'Very High';
  else if (currentCount >= 2) currentActivity = 'High';
  else if (currentCount >= 1) currentActivity = 'Medium';

  return {
    best_windows: windows,
    current_activity: currentActivity,
    moon_tip: moonPhase === 'Full Moon' ? '🌕 Full Moon — excellent night fishing!' :
              moonPhase === 'New Moon'  ? '🌑 New Moon — good daytime feeding' :
              '🌙 Normal lunar conditions',
    temperature_note: temperature < 18 ? '❄️ Cold water — fish sluggish, use slow presentation' :
                      temperature > 34 ? '🔥 Hot water — fish deeper, only early morning' :
                      '✅ Temperature ideal for active feeding',
  };
}

// ─── Water quality scoring ────────────────────────────────────────────────────
function scoreWaterQuality({ color, turbidity, smell, foam, flow, surroundings }) {
  const condition = classifyWater(color, turbidity, smell, foam, flow);
  let score = 7, issues = [], positives = [];

  if (condition === 'polluted')    { score -= 5; issues.push('🚫 Water is polluted — avoid fishing'); }
  if (condition === 'low_oxygen')  { score -= 3; issues.push('❌ Low oxygen — few fish will be active'); }
  if (condition === 'muddy')       { score -= 1; issues.push('⚠️ Muddy water — use strong-smelling bait'); }
  if (condition === 'green_algae') { score -= 1; issues.push('⚠️ Algae bloom — oxygen may drop at night'); }
  if (condition === 'clear')       { score += 2; positives.push('✅ Clear water — excellent fishing conditions'); }

  if (smell === 'fishy')      { score += 2; positives.push('✅ Fishy smell — fish are actively present!'); }
  if (flow === 'fast')        { score += 1; positives.push('✅ Fast flow — well oxygenated water'); }
  if (surroundings === 'forest') { score += 1; positives.push('✅ Forest surroundings — pristine water'); }
  if (surroundings === 'industrial') { score -= 3; issues.push('🚫 Industrial area — contamination risk'); }

  score = Math.max(1, Math.min(10, score));
  const suitable_bait = condition === 'muddy' || condition === 'low_oxygen'
    ? ['Chicken liver', 'Earthworms', 'Blood worms', 'Strongly scented paste']
    : ['Earthworms', 'Rice balls', 'Bread dough', 'Natural baits'];

  return { score, condition, issues, positives, suitable_bait,
    verdict: score >= 8 ? '🟢 Excellent' : score >= 6 ? '🟡 Good' : score >= 4 ? '🟠 Average' : '🔴 Poor'
  };
}

module.exports = { predictFish, predictBestTime, scoreWaterQuality, getSeason, FISH_DB };
