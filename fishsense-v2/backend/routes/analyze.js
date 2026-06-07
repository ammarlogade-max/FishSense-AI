const r = require('express').Router();
const { analyzeWaterPhoto } = require('../controllers/fishController');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5*1024*1024 } });

// POST /api/analyze/water-photo — upload image + get fish intelligence
r.post('/water-photo', upload.single('image'), async (req, res) => {
  // Extract any provided form data
  const body = req.body;
  // If image uploaded, we do color-based analysis
  // In production: pipe to TF.js model or Google Vision
  if (req.file) {
    // Simulate image analysis — returns inferred conditions
    body.color      = body.color      || 'slightly_muddy';
    body.turbidity  = body.turbidity  || 'slight';
    body.smell      = body.smell      || 'none';
    body.foam       = body.foam       || 'none';
    body.flow       = body.flow       || 'moderate';
    body.surroundings = body.surroundings || 'rural';
  }
  return analyzeWaterPhoto({ body }, res);
});

// POST /api/analyze/conditions — text based water analysis
r.post('/conditions', analyzeWaterPhoto);

module.exports = r;
