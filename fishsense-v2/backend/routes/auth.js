// routes/auth.js
const r1 = require('express').Router();
const { register, login, getProfile } = require('../controllers/authController');
const auth = require('../middleware/auth');
r1.post('/register', register);
r1.post('/login', login);
r1.get('/profile', auth, getProfile);
module.exports = r1;
