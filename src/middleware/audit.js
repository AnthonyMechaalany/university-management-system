const AuditLog = require('../models/AuditLog');

const audit = async (entityType, entityId, action, payload = null, performedBy = null, note = null) => {
  try {
    await AuditLog.create({ entityType, entityId, action, payload, performedBy, note });
  } catch (err) {
    console.error('⚠️ Audit write failed:', err.message);
  }
};

module.exports = audit;
