const jwt = require('jsonwebtoken');
require('dotenv').config();
const { User } = require('../models');

async function authMiddleware(req,res,next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({message:'No token'});
  const token = auth.split(' ')[1];
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.id);
    if(!user) return res.status(401).json({message:'Invalid token user'});
    req.user = user;
    next();
  }catch(err){
    return res.status(401).json({message:'Invalid token', error: err.message});
  }
}

function requireRole(...roles){
  return (req,res,next)=>{
    if(!req.user || !roles.includes(req.user.role)) return res.status(403).json({message:'Forbidden'});
    next();
  }
}

module.exports = { authMiddleware, requireRole };
