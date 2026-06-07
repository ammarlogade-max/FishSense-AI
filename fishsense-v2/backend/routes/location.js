const router = require('express').Router();
const { getNearbyWaterBodies, getSpotDetails } = require('../controllers/locationController');
router.get('/water-bodies', getNearbyWaterBodies);
router.get('/spot-details', getSpotDetails);
module.exports = router;
