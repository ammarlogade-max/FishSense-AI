const { predictFish, predictBestTime, scoreWaterQuality, FISH_DB } = require('../../ai-engine/fishIntelligence');

// ─── Main fish prediction endpoint ───────────────────────────────────────────
exports.predictFish = async (req, res) => {
  try {
    const {
      water_type = 'pond',
      water_condition = 'clear',
      temperature = 25,
      hour,
      month,
      region = '',
      depth = 'mid',
    } = req.body;

    const now = new Date();
    const h = hour  !== undefined ? Number(hour)  : now.getHours();
    const m = month !== undefined ? Number(month) : now.getMonth() + 1;

    const fishList = predictFish({
      waterType: water_type,
      waterCondition: water_condition,
      temperature: Number(temperature),
      hour: h,
      month: m,
      region,
      depth,
    });

    const timing = predictBestTime(water_type, fishList, Number(temperature), 'Full Moon');

    // Build actionable output
    const topFish = fishList.slice(0, 4);
    const actionable = topFish.map(f => ({
      name:        f.name,
      hindi:       f.hindi,
      probability: f.probability,
      layer:       f.layer,
      layer_depth: f.layer === 'surface' ? 'Top 30cm of water' :
                   f.layer === 'mid'     ? '30cm–1m depth' :
                   'Near the bottom',
      best_bait:   f.baits.natural[0] || 'Earthworms',
      all_baits:   f.baits.natural.slice(0, 3),
      lure:        f.baits.artificial[0] || null,
      hook_size:   f.hook,
      line:        f.line,
      technique:   f.technique,
      tip:         f.tip,
      peak_time:   f.peak_hours,
      weight_range: f.weight_range,
    }));

    res.json({
      success: true,
      inputs: { water_type, water_condition, temperature, hour: h, month: m, region },
      fish_predictions: actionable,
      timing,
      summary: buildSummary(actionable, timing),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get bait recommendations ─────────────────────────────────────────────────
exports.getBaitRecommendation = async (req, res) => {
  try {
    const { species, water_type, season, time_of_day, water_condition } = req.query;
    const fish = FISH_DB[species];
    if (!fish) return res.status(404).json({ error: 'Species not found' });

    res.json({
      species,
      hindi: fish.hindi,
      natural_baits:   fish.baits.natural,
      artificial_lures: fish.baits.artificial,
      hook_size:   fish.hook,
      line_weight: fish.line,
      technique:   fish.technique,
      tip:         fish.tip,
      best_time:   fish.peak_hours.slice(0, 3).map(h =>
        h < 12 ? `${h}AM` : h === 12 ? '12PM' : `${h-12}PM`
      ).join(', '),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get all species ──────────────────────────────────────────────────────────
exports.getAllSpecies = async (req, res) => {
  const species = Object.entries(FISH_DB).map(([name, data]) => ({
    name,
    hindi: data.hindi,
    scientific: data.scientific,
    water_types: data.water,
    layer: data.layer,
    weight_range: data.weight_range,
    top_bait: data.baits.natural[0],
    technique: data.technique,
  }));
  res.json({ total: species.length, species });
};

// ─── Analyze water photo (simulated CV logic) ─────────────────────────────────
exports.analyzeWaterPhoto = async (req, res) => {
  try {
    // Image analysis based on dominant color detection
    // In production: use TensorFlow.js or Google Vision API
    // For now: smart rule-based analysis from user inputs
    const { color, turbidity, smell, foam, flow, surroundings } = req.body;

    const result = scoreWaterQuality({ color, turbidity, smell, foam, flow, surroundings });

    // Get fish recommendations based on condition
    const fishForCondition = predictFish({
      waterType: req.body.water_type || 'pond',
      waterCondition: result.condition,
      temperature: req.body.temperature || 25,
      hour: new Date().getHours(),
      month: new Date().getMonth() + 1,
      region: '',
      depth: 'mid',
    });

    res.json({
      water_quality: result,
      fish_predictions: fishForCondition.slice(0, 4),
      recommended_baits: result.suitable_bait,
      fishing_advice: result.score >= 6
        ? '✅ Good conditions — go fishing!'
        : result.score >= 4
        ? '⚠️ Manageable — use strong-smelling bait'
        : '❌ Poor conditions — try different location',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Build simple actionable summary ─────────────────────────────────────────
function buildSummary(fish, timing) {
  if (!fish.length) return 'No fish predicted for current conditions.';
  const top = fish[0];
  return {
    top_catch: `${top.name} (${top.probability}% chance)`,
    use_bait: top.best_bait,
    fish_at_depth: top.layer_depth,
    best_time_today: timing.best_windows[0]?.time || 'Early morning',
    current_activity: timing.current_activity,
    quick_tip: top.tip,
  };
}
