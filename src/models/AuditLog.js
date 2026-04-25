const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sqlite');

const AuditLog = sequelize.define('AuditLog', {
  id:         { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  entityType: { type: DataTypes.STRING,  allowNull: false },
  entityId:   { type: DataTypes.STRING,  allowNull: false },
  action:     { type: DataTypes.ENUM('CREATE', 'UPDATE', 'DELETE'), allowNull: false },
  payload: {
    type: DataTypes.TEXT, allowNull: true,
    get() { const r = this.getDataValue('payload'); try { return r ? JSON.parse(r) : null; } catch { return r; } },
    set(v) { this.setDataValue('payload', v ? JSON.stringify(v) : null); },
  },
  performedBy: { type: DataTypes.STRING, allowNull: true }, // user email
  note:        { type: DataTypes.STRING, allowNull: true  },
}, { tableName: 'audit_logs', timestamps: true });

module.exports = AuditLog;
