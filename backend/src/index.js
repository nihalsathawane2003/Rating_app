const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize, User } = require('./models');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const ownerRoutes = require('./routes/owner');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);

// simple health
app.get('/api/health', (req,res)=> res.json({ ok:true }));

const PORT = process.env.PORT || 4000;

async function start(){
  await sequelize.authenticate();
  // sync models (use migrations in prod)
  await sequelize.sync({ alter: true });
  console.log('DB synced');
  app.listen(PORT, ()=> console.log('Server listening on port', PORT));
}

start().catch(err=>{ console.error('Failed to start:', err); process.exit(1); });
