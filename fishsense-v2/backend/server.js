require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const rateLimit = require('express-rate-limit');

const authRoutes      = require('./routes/auth');
const locationRoutes  = require('./routes/location');
const fishRoutes      = require('./routes/fish');
const weatherRoutes   = require('./routes/weather');
const spotsRoutes     = require('./routes/spots');
const analyzeRoutes   = require('./routes/analyze');
const catchRoutes     = require('./routes/catches');
const communityRoutes = require('./routes/community');

const app = express();

app.use(helmet({ crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use(limiter);

// Routes
app.use('/api/auth',      authRoutes);
app.use('/api/location',  locationRoutes);
app.use('/api/fish',      fishRoutes);
app.use('/api/weather',   weatherRoutes);
app.use('/api/spots',     spotsRoutes);
app.use('/api/analyze',   analyzeRoutes);
app.use('/api/catches',   catchRoutes);
app.use('/api/community', communityRoutes);

// Health
app.get('/', (req, res) => res.json({
  status: 'ok',
  app: 'FishSense AI v2.0',
  message: '🎣 India\'s Intelligent Fishing Assistant'
}));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 FishSense AI running on port ${PORT}`));
