// routes/weather.js
const r1 = require('express').Router();
r1.get('/', require('../controllers/weatherController').getWeather);
module.exports = r1;
