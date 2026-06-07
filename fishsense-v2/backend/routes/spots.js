const r = require('express').Router();
const { spotsCtrl } = require('../controllers/dataControllers');
const auth = require('../middleware/auth');
r.get('/', spotsCtrl.getAll);
r.get('/nearby', spotsCtrl.getNearby);
r.post('/', auth, spotsCtrl.create);
r.put('/:id/upvote', auth, spotsCtrl.upvote);
module.exports = r;
