// ─── spotsController.js ───────────────────────────────────────────────────────
const supabase = require('../config/db');

function dist(lat1,lon1,lat2,lon2){
  const R=6371,dLat=(lat2-lat1)*Math.PI/180,dLon=(lon2-lon1)*Math.PI/180;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

const spotsCtrl = {
  getAll: async (req, res) => {
    try {
      const { water_type, state } = req.query;
      let q = supabase.from('spots').select('*').order('upvotes',{ascending:false});
      if (water_type) q = q.eq('water_type', water_type);
      if (state)      q = q.eq('state', state);
      const { data, error } = await q;
      if (error) return res.status(400).json({ error: error.message });
      res.json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  getNearby: async (req, res) => {
    try {
      const { lat, lng, radius = 50 } = req.query;
      const { data, error } = await supabase.from('spots').select('*');
      if (error) return res.status(400).json({ error: error.message });
      const nearby = data
        .map(s => ({ ...s, distance_km: Math.round(dist(lat,lng,s.latitude,s.longitude)*10)/10 }))
        .filter(s => s.distance_km <= Number(radius))
        .sort((a,b) => a.distance_km - b.distance_km);
      res.json(nearby);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  create: async (req, res) => {
    try {
      const { name,latitude,longitude,water_type,fish_species,best_time,best_bait,state,district,description } = req.body;
      const { data, error } = await supabase.from('spots').insert([{user_id:req.user.id,name,latitude,longitude,water_type,fish_species,best_time,best_bait,state,district,description}]).select().single();
      if (error) return res.status(400).json({ error: error.message });
      res.status(201).json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  upvote: async (req, res) => {
    try {
      const { data: s } = await supabase.from('spots').select('upvotes').eq('id',req.params.id).single();
      const { data, error } = await supabase.from('spots').update({upvotes:(s?.upvotes||0)+1}).eq('id',req.params.id).select().single();
      if (error) return res.status(400).json({ error: error.message });
      res.json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
};

// ─── catchesController.js ─────────────────────────────────────────────────────
const catchesCtrl = {
  log: async (req, res) => {
    try {
      const { spot_id, species, weight_kg, bait_used, notes, is_released } = req.body;
      const { data, error } = await supabase.from('catches').insert([{user_id:req.user.id,spot_id,species,weight_kg,bait_used,notes,is_released:is_released||false}]).select().single();
      if (error) return res.status(400).json({ error: error.message });
      res.status(201).json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  getMy: async (req, res) => {
    try {
      const { data, error } = await supabase.from('catches').select('*,spots(name,water_type)').eq('user_id',req.user.id).order('created_at',{ascending:false});
      if (error) return res.status(400).json({ error: error.message });
      res.json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  getStats: async (req, res) => {
    try {
      const { data } = await supabase.from('catches').select('*').eq('user_id',req.user.id);
      const total = data?.length || 0;
      const weight = data?.reduce((s,c)=>s+(c.weight_kg||0),0).toFixed(1) || 0;
      const species = [...new Set(data?.map(c=>c.species))].length;
      const baits = {};
      data?.forEach(c=>{ if(c.bait_used) baits[c.bait_used]=(baits[c.bait_used]||0)+1; });
      const favBait = Object.entries(baits).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'N/A';
      res.json({ total_catches:total, total_weight_kg:weight, species_count:species, favorite_bait:favBait });
    } catch(e){ res.status(500).json({error:e.message}); }
  },
};

// ─── communityController.js ───────────────────────────────────────────────────
const communityCtrl = {
  getFeed: async (req, res) => {
    try {
      const { page=1 } = req.query;
      const offset = (Number(page)-1)*20;
      const { data, error } = await supabase.from('posts').select('*,users(name,state),spots(name,water_type)').order('created_at',{ascending:false}).range(offset,offset+19);
      if (error) return res.status(400).json({ error: error.message });
      res.json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  createPost: async (req, res) => {
    try {
      const { caption, spot_id, catch_id, photo_url } = req.body;
      const { data, error } = await supabase.from('posts').insert([{user_id:req.user.id,caption,spot_id,catch_id,photo_url}]).select().single();
      if (error) return res.status(400).json({ error: error.message });
      res.status(201).json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  likePost: async (req, res) => {
    try {
      const { data: p } = await supabase.from('posts').select('likes').eq('id',req.params.id).single();
      const { data, error } = await supabase.from('posts').update({likes:(p?.likes||0)+1}).eq('id',req.params.id).select().single();
      if (error) return res.status(400).json({ error: error.message });
      res.json(data);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
  getLeaderboard: async (req, res) => {
    try {
      const { data } = await supabase.from('catches').select('user_id,users(name,state,district)');
      const counts = {};
      data?.forEach(c=>{ if(!counts[c.user_id]) counts[c.user_id]={user:c.users,count:0}; counts[c.user_id].count++; });
      const lb = Object.values(counts).sort((a,b)=>b.count-a.count).slice(0,20).map((e,i)=>({rank:i+1,...e}));
      res.json(lb);
    } catch(e){ res.status(500).json({error:e.message}); }
  },
};

module.exports = { spotsCtrl, catchesCtrl, communityCtrl };
