const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const { Store, Rating, User } = require('../models');

router.use(authMiddleware, requireRole('OWNER'));

// dashboard: list users who submitted ratings for owner's stores + avg rating
router.get('/dashboard', async (req,res)=>{
  const ownerId = req.user.id;
  const stores = await Store.findAll({ where:{ ownerId } });
  const data = await Promise.all(stores.map(async s=>{
    const ratings = await Rating.findAll({ where:{ storeId: s.id }, include: [{ model: User, attributes:['id','name','email'] }] });
    const avg = ratings.length ? (ratings.reduce((a,r)=>a + r.score,0)/ratings.length).toFixed(2) : null;
    return { store: s.toJSON(), avgRating: avg, ratings: ratings.map(r=>({ user: r.User ? { id: r.User.id, name: r.User.name, email: r.User.email } : null, score: r.score })) };
  }));
  res.json(data);
});

module.exports = router;
