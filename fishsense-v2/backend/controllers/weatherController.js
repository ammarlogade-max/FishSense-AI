const axios = require('axios');

function getMoonPhase() {
  const now = new Date();
  let year = now.getFullYear(), month = now.getMonth() + 1, day = now.getDate();
  if (month < 3) { year--; month += 12; }
  month++;
  const jd = (365.25 * year) + (30.6 * month) + day - 694039.09;
  const b = Math.round((jd / 29.5305882 - Math.floor(jd / 29.5305882)) * 8);
  const phases = ['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'];
  const phase = phases[b % 8];
  return {
    phase,
    fishing_impact: phase === 'Full Moon' ? 'Excellent night fishing 🌕' :
                    phase === 'New Moon'  ? 'Good daytime fishing 🌑' :
                    'Normal conditions 🌙',
  };
}

function calcFishingScore(current) {
  let score = 5;
  const t = current.temperature_2m || 25;
  const w = current.wind_speed_10m || 10;
  const p = current.pressure_msl   || 1013;
  const r = current.precipitation  || 0;

  if (t >= 20 && t <= 30) score += 2; else if (t < 12 || t > 36) score -= 2;
  if (w < 10) score += 1; else if (w > 25) score -= 2;
  if (p > 1015) score += 1; else if (p < 1005) score -= 1;
  if (r > 5) score -= 2; else if (r > 0 && r < 2) score += 0.5;

  return { score: Math.round(Math.max(1, Math.min(10, score))), temp: t, wind: w, pressure: p, rain: r };
}

exports.getWeather = async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

  try {
    const resp = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat, longitude: lng,
        current: 'temperature_2m,wind_speed_10m,wind_direction_10m,precipitation,weathercode,pressure_msl,relative_humidity_2m,cloud_cover',
        hourly: 'temperature_2m,precipitation_probability,wind_speed_10m',
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset',
        timezone: 'Asia/Kolkata',
        forecast_days: 3,
      },
      timeout: 10000,
    });

    const d = resp.data;
    const c = d.current || {};
    const moon = getMoonPhase();
    const { score, temp, wind, pressure, rain } = calcFishingScore(c);

    const advice = [];
    if (temp >= 20 && temp <= 30) advice.push('✅ Temperature ideal for fishing');
    else if (temp > 30) advice.push('⚠️ Hot — fish go deep, try early morning only');
    else advice.push('❄️ Cold — fish slow, use slow presentation');
    if (wind < 10) advice.push('✅ Low wind — excellent for casting');
    else if (wind > 25) advice.push('❌ High wind — difficult conditions');
    if (pressure > 1013) advice.push('✅ High pressure — fish actively feeding');
    else advice.push('⚠️ Low pressure — fish may go deeper');
    if (rain > 0) advice.push('🌧️ Recent rain — fish moved to shallows');

    // Best hours from hourly
    const best_hours = ['Early morning 5AM–8AM', 'Evening 5PM–7PM'];

    res.json({
      current: {
        temperature:   c.temperature_2m,
        wind_speed:    c.wind_speed_10m,
        humidity:      c.relative_humidity_2m,
        pressure:      c.pressure_msl,
        precipitation: c.precipitation,
        cloud_cover:   c.cloud_cover,
      },
      fishing_score: score,
      fishing_advice: advice,
      best_fishing_hours: best_hours,
      moon_phase: moon,
      daily_forecast: d.daily,
    });
  } catch (err) {
    res.status(503).json({ error: 'Weather service unavailable', detail: err.message });
  }
};
