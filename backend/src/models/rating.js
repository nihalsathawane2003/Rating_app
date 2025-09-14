const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./user');
const Store = require('./store');

const Rating = sequelize.define('Rating', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  score: { type: DataTypes.INTEGER, allowNull: false },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  storeId: { type: DataTypes.INTEGER, allowNull: false }
}, { timestamps: true });

Rating.belongsTo(User, { foreignKey: 'userId' });
Rating.belongsTo(Store, { foreignKey: 'storeId' });
Store.hasMany(Rating, { foreignKey: 'storeId' });
User.hasMany(Rating, { foreignKey: 'userId' });

module.exports = Rating;
