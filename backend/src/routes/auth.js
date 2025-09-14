const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
require('dotenv').config();

// signup for normal users (public)
router.post('/signup', [
  body('name').isLength({min:20, max:60}),
  body('email').isEmail(),
  body('password').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/),
  body('address').optional().isLength({max:400})
], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { name,email,password,address } = req.body;
  const existing = await User.findOne({where:{email}});
  if(existing) return res.status(400).json({message:'Email already used'});
  const hashed = await bcrypt.hash(password,10);
  const user = await User.create({ name,email,password:hashed,address,role:'USER' });
  return res.json({message:'Signup success', user:{id:user.id,name:user.name,email:user.email,role:user.role}});
});

// login (for all roles)
router.post('/login', [ body('email').isEmail(), body('password').isLength({min:8}) ], async (req,res)=>{
  const errors = validationResult(req); if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { email,password } = req.body;
  const user = await User.findOne({where:{email}});
  if(!user) return res.status(400).json({message:'Invalid credentials'});
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(400).json({message:'Invalid credentials'});
  const token = jwt.sign({id:user.id, role:user.role}, process.env.JWT_SECRET, {expiresIn:'7d'});
  res.json({ token, user:{id:user.id,name:user.name,email:user.email,role:user.role,address:user.address} });
});

module.exports = router;
