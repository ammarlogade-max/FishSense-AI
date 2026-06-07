const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const supabase = require('../config/db');

exports.register = async (req, res) => {
  const { name, phone, password, language = 'hindi', state = '', district = '' } = req.body;
  if (!name || !phone || !password) return res.status(400).json({ error: 'name, phone, password required' });
  try {
    const { data: ex } = await supabase.from('users').select('id').eq('phone', phone).single();
    if (ex) return res.status(400).json({ error: 'Phone already registered' });
    const hash = await bcrypt.hash(password, 10);
    const { data, error } = await supabase.from('users').insert([{ name, phone, password: hash, language, state, district }]).select().single();
    if (error) return res.status(400).json({ error: error.message });
    const token = jwt.sign({ id: data.id, phone }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ token, user: { id: data.id, name: data.name, phone: data.phone } });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.login = async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ error: 'phone and password required' });
  try {
    const { data: user } = await supabase.from('users').select('*').eq('phone', phone).single();
    if (!user || !await bcrypt.compare(password, user.password))
      return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, phone }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id, name: user.name, phone: user.phone, language: user.language } });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getProfile = async (req, res) => {
  try {
    const { data, error } = await supabase.from('users').select('id,name,phone,language,state,district,created_at').eq('id', req.user.id).single();
    if (error) return res.status(404).json({ error: 'User not found' });
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
};
