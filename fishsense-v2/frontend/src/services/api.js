import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('fs_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fs_token');
      localStorage.removeItem('fs_user');
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: d => api.post('/auth/register', d),
  login:    d => api.post('/auth/login', d),
  profile:  ()=> api.get('/auth/profile'),
};

export const locationAPI = {
  getWaterBodies: (lat, lng, radius) =>
    api.get('/location/water-bodies', { params: { lat, lng, radius } }),
  getSpotDetails: (lat, lng, water_type, name) =>
    api.get('/location/spot-details', { params: { lat, lng, water_type, name } }),
};

export const fishAPI = {
  predict:      d  => api.post('/fish/predict', d),
  getBait:      p  => api.get('/fish/bait', { params: p }),
  getAllSpecies: () => api.get('/fish/species'),
  analyzeWater: d  => api.post('/fish/analyze-water', d),
};

export const weatherAPI = {
  get: (lat, lng) => api.get('/weather', { params: { lat, lng } }),
};

export const spotsAPI = {
  getAll:     p  => api.get('/spots', { params: p }),
  getNearby:  (lat, lng, radius) => api.get('/spots/nearby', { params: { lat, lng, radius } }),
  create:     d  => api.post('/spots', d),
  upvote:     id => api.put(`/spots/${id}/upvote`),
};

export const catchesAPI = {
  log:      d  => api.post('/catches', d),
  getMy:    () => api.get('/catches/my'),
  getStats: () => api.get('/catches/stats'),
};

export const communityAPI = {
  getFeed:      p  => api.get('/community/feed', { params: p }),
  createPost:   d  => api.post('/community/post', d),
  likePost:     id => api.put(`/community/post/${id}/like`),
  leaderboard:  () => api.get('/community/leaderboard'),
};

export const analyzeAPI = {
  conditions: d => api.post('/analyze/conditions', d),
  photo:      fd => api.post('/analyze/water-photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export default api;
