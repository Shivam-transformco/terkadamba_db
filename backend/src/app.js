import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import env from './config/env.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import devoteeRoutes from './routes/devotee.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import aiRoutes from './routes/ai.routes.js';

const app = express();

// Security middleware
app.use(helmet());

// CORS
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check
app.get('/api/health', async (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const debug = {
    success: true,
    timestamp: new Date().toISOString(),
    db: dbStates[mongoose.connection.readyState],
    dbName: mongoose.connection.name || 'none',
    dbHost: mongoose.connection.host || 'none',
    uriHasDbName: /mongodb\.net\/[a-zA-Z]/.test(env.MONGODB_URI || ''),
    corsOrigin: env.CORS_ORIGIN,
    nodeEnv: env.NODE_ENV,
  };

  // Try to find the admin user directly
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await mongoose.connection.db.collection('users').findOne({ email: 'admin@terkadamba.org' });
      debug.adminFound = !!user;
      debug.adminHasPassword = !!(user && user.password);
      if (user && user.password) {
        debug.passwordMatch = await bcrypt.compare('Admin@123', user.password);
      }
    }
  } catch (e) {
    debug.debugError = e.message;
  }

  res.json(debug);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/devotees', devoteeRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai', aiRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

export default app;
