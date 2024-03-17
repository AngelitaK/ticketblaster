const { DataTypes } = require('sequelize');
const sequelize = require('../config/database'); 

const Event = sequelize.define('Event', {
  event_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  event_name: {
    type: DataTypes.STRING(64),
    allowNull: false,
  },
  event_datetime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },
  event_details: {
    type: DataTypes.STRING(64),
    allowNull: false,
  },
  event_location: {
    type: DataTypes.STRING(64),
    allowNull: false,
  },
});

module.exports = Event;
