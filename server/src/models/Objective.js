const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Objective = sequelize.define('Objective', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  target_value: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  current_value: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  week_start: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  week_end: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  owner_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'objectives',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Objective;

// Made with Bob
