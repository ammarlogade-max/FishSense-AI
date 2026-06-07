const r = require('express').Router();
const { catchesCtrl } = require('../controllers/dataControllers');
const auth = require('../middleware/auth');
r.post('/', auth, catchesCtrl.log);
r.get('/my', auth, catchesCtrl.getMy);
r.get('/stats', auth, catchesCtrl.getStats);
module.exports = r;
