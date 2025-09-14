const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const { Store, Rating } = require('../models');
const { body, validationResult } = require('express-validator');

router.use(authMiddleware, requireRole('USER','ADMIN','OWNER'));

// list stores for normal users (search by name/address)
router.get('/stores', async (req,res)=>{
  const { name, address, page=1, limit=50, sortBy='name', sortDir='ASC' } = req.query;
  const where = {};
  if(name) where.name = { [require('sequelize').Op.like ]: `%${name}%` };
  if(address) where.address = { [require('sequelize').Op.like ]: `%${address}%` };
  const stores = await Store.findAll({ where, order:[[sortBy, sortDir]], limit: parseInt(limit), offset: (page-1)*limit });
  const results = await Promise.all(stores.map(async s=>{
    // avg rating
    const avg = await Rating.findAll({ where:{ storeId: s.id }, attributes:[[require('sequelize').fn('AVG', require('sequelize').col('score')), 'avg']] });
    const rating = avg?.[0]?.dataValues?.avg ? Number(avg[0].dataValues.avg).toFixed(2) : null;
    // user's rating
    const my = await Rating.findOne({ where:{ storeId: s.id, userId: req.user.id } });
    return { ...s.toJSON(), overallRating: rating, myRating: my ? my.score : null };
  }));
  res.json(results);
});

// submit or update rating
router.post('/stores/:storeId/rate', [ body('score').isInt({min:1,max:5}) ], async (req,res)=>{
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const storeId = req.params.storeId;
  const { score } = req.body;
  const existing = await Rating.findOne({ where:{ storeId, userId: req.user.id } });
  if(existing){
    existing.score = score;
    await existing.save();
    return res.json({ message: 'Rating updated', rating: existing });
  }
  const rating = await Rating.create({ score, storeId, userId: req.user.id });
  res.json({ message: 'Rating submitted', rating });
});

module.exports = router;
