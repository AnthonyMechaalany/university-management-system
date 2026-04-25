require('dotenv').config();
const express = require('express');
const path    = require('path');
const morgan  = require('morgan');

const connectMongoDB       = require('./config/mongodb');
const { connectSQLite }    = require('./config/sqlite');

const authRoutes       = require('./routes/authRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const courseRoutes     = require('./routes/courseRoutes');
const studentRoutes    = require('./routes/studentRoutes');
const auditLogRoutes   = require('./routes/auditLogRoutes');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Serve frontend static files ───────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../public')));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/courses',     courseRoutes);
app.use('/api/students',    studentRoutes);
app.use('/api/audit-logs',  auditLogRoutes);

// ── Serve frontend for any non-API route (SPA fallback) ───────────────────────
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../public/index.html'));
  }
});

// ── 404 for unknown API routes ────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const start = async () => {
  await connectMongoDB();
  await connectSQLite();
  app.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));
};
start();
