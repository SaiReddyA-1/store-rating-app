import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import storeRoutes from './routes/storeRoutes.js';
import ownerRoutes from './routes/ownerRoutes.js';

dotenv.config();

// Builds the Express app but never calls listen. Two entry points import this:
// backend/src/server.js for local development and api/index.js for Vercel.
const app = express();

// On Vercel the frontend is served from the same origin, so CORS is only ever
// exercised by the Vite dev server on port 5173.
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/owner', ownerRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Final safety net. Without this an unhandled throw inside a route surfaces as
// an opaque 500 with no message, which is painful to debug on a serverless host.
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Something went wrong on the server.',
  });
});

export default app;
