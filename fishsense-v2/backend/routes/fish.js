// routes/fish.js
const r = require('express').Router();
const ctrl = require('../controllers/fishController');
r.post('/predict', ctrl.predictFish);
r.get('/bait', ctrl.getBaitRecommendation);
r.get('/species', ctrl.getAllSpecies);
r.post('/analyze-water', ctrl.analyzeWaterPhoto);
module.exports = r;
