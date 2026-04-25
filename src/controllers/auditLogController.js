const AuditLog = require('../models/AuditLog');

const getAllLogs = async (req, res) => {
  try {
    const { entityType, action, limit = 100 } = req.query;
    const where = {};
    if (entityType) where.entityType = entityType;
    if (action) where.action = action.toUpperCase();
    const logs = await AuditLog.findAll({ where, order: [['createdAt', 'DESC']], limit: parseInt(limit) });
    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getLogById = async (req, res) => {
  try {
    const log = await AuditLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ success: false, message: 'Log not found' });
    res.json({ success: true, data: log });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createLog = async (req, res) => {
  try {
    const { entityType, entityId, action, payload, note } = req.body;
    if (!entityType || !entityId || !action)
      return res.status(400).json({ success: false, message: 'entityType, entityId, action required' });
    const log = await AuditLog.create({ entityType, entityId, action, payload, note, performedBy: req.user?.email });
    res.status(201).json({ success: true, data: log });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const deleteLog = async (req, res) => {
  try {
    const log = await AuditLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ success: false, message: 'Log not found' });
    await log.destroy();
    res.json({ success: true, message: 'Log deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getAllLogs, getLogById, createLog, deleteLog };
