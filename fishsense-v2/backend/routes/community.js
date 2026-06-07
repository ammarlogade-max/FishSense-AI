const r = require('express').Router();
const { communityCtrl } = require('../controllers/dataControllers');
const auth = require('../middleware/auth');
r.get('/feed', communityCtrl.getFeed);
r.post('/post', auth, communityCtrl.createPost);
r.put('/post/:id/like', auth, communityCtrl.likePost);
r.get('/leaderboard', communityCtrl.getLeaderboard);
module.exports = r;
