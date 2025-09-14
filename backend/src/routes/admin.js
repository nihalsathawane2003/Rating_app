const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const { User, Store, Rating } = require('../models');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');

// apply auth + admin role to all admin routes
router.use(authMiddleware, requireRole('ADMIN'));

// dashboard counts
router.get('/dashboard', async (req,res)=>{
  const totalUsers = await User.count();
  const totalStores = await Store.count();
  const totalRatings = await Rating.count();
  res.json({ totalUsers, totalStores, totalRatings });
});

// add new store (optionally assign owner by ownerId)
router.post('/stores', [ body('name').isLength({min:1}), body('address').optional().isLength({max:400}) ], async (req,res)=>{
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { name,email,address,ownerId } = req.body;
  const store = await Store.create({ name,email,address, ownerId: ownerId || null });
  res.json({ store });
});

// add new user (admin creating user or admin)
router.post('/users', [ body('name').isLength({min:20,max:60}), body('email').isEmail(), body('password').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/), body('address').optional().isLength({max:400}), body('role').isIn(['ADMIN','USER','OWNER']) ], async (req,res)=>{
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { name,email,password,address,role } = req.body;
  const existing = await User.findOne({where:{email}});
  if(existing) return res.status(400).json({message:'Email already used'});
  const hashed = await bcrypt.hash(password,10);
  const user = await User.create({ name,email,password:hashed,address,role });
  res.json({ user:{id:user.id,name:user.name,email:user.email,role:user.role,address:user.address} });
});

// list stores with filter and sorting
router.get('/stores', async (req,res)=>{
  const { name, email, address, sortBy='name', sortDir='ASC', page=1, limit=50 } = req.query;
  const where = {};
  if(name) where.name = { [require('sequelize').Op.like ]: `%${name}%` };
  if(email) where.email = { [require('sequelize').Op.like ]: `%${email}%` };
  if(address) where.address = { [require('sequelize').Op.like ]: `%${address}%` };
  const stores = await Store.findAll({ where, order:[[sortBy, sortDir]], limit: parseInt(limit), offset: (page-1)*limit });
  // compute rating for each store
  const results = await Promise.all(stores.map(async s=>{
    const avg = await Rating.findAll({ where:{ storeId: s.id }, attributes:[[require('sequelize').fn('AVG', require('sequelize').col('score')), 'avg']] });
    const rating = avg?.[0]?.dataValues?.avg ? Number(avg[0].dataValues.avg).toFixed(2) : null;
    return { ...s.toJSON(), rating };
  }));
  res.json(results);
});

// list users (admin+normal) with filters
router.get('/users', async (req,res)=>{
  const { name, email, address, role, sortBy='name', sortDir='ASC', page=1, limit=50 } = req.query;
  const where = {};
  if(name) where.name = { [require('sequelize').Op.like ]: `%${name}%` };
  if(email) where.email = { [require('sequelize').Op.like ]: `%${email}%` };
  if(address) where.address = { [require('sequelize').Op.like ]: `%${address}%` };
  if(role) where.role = role;
  const users = await User.findAll({ where, order:[[sortBy, sortDir]], attributes:['id','name','email','address','role'] });
  res.json(users);
});

// view details of one user (if owner, include rating of their store(s))
router.get('/users/:id', async (req,res)=>{
  const id = req.params.id;
  const user = await User.findByPk(id, { attributes:['id','name','email','address','role'] });
  if(!user) return res.status(404).json({message:'Not found'});
  const json = user.toJSON();
  if(user.role === 'OWNER'){
    const stores = await Store.findAll({ where:{ ownerId: user.id } });
    const storesWithRating = await Promise.all(stores.map(async s=>{
      const avg = await Rating.findAll({ where:{storeId:s.id}, attributes:[[require('sequelize').fn('AVG', require('sequelize').col('score')), 'avg']] });
      const rating = avg?.[0]?.dataValues?.avg ? Number(avg[0].dataValues.avg).toFixed(2) : null;
      return {...s.toJSON(), rating };
    }));
    json.stores = storesWithRating;
  }
  res.json(json);
});

module.exports = router;
