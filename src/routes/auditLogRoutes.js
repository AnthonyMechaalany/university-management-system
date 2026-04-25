const express = require('express');
const r = express.Router();
const { protect } = require('../middleware/auth');
const { getAllLogs, getLogById, createLog, deleteLog } = require('../controllers/auditLogController');
r.use(protect);
r.get('/', getAllLogs); r.get('/:id', getLogById); r.post('/', createLog); r.delete('/:id', deleteLog);
module.exports = r;
