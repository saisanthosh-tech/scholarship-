import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import authRoutes from './routes/auth';
import scholarshipRoutes from './routes/scholarships';
import matchRoutes from './routes/matches';
import { initializeDatabase } from './models/database';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/scholarmatch'
});

// Store pool in app for use in routes
app.use((req: any, res: any, next: any) => {
  req.pool = pool;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/matches', matchRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Demo endpoint
app.get('/api/demo', (req: Request, res: Response) => {
  res.json({ 
    message: 'ScholarMatch API is running!',
    endpoints: {
      health: '/health',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      scholarships: 'GET /api/scholarships',
      matches: 'GET /api/matches'
    }
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Try to initialize database (optional for demo)
    try {
      await initializeDatabase(pool);
      console.log('✅ Database initialized');
    } catch (dbError) {
      console.log('⚠️ Database initialization skipped (running in demo mode)');
      console.log('💡 To use full features, set up PostgreSQL and configure DATABASE_URL');
    }
    
    app.listen(port, () => {
      console.log(`✅ ScholarMatch backend running on port ${port}`);
      console.log(`🚀 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📍 API Base: http://localhost:${port}`);
      console.log(`🔗 Health Check: http://localhost:${port}/health`);
      console.log(`📚 Demo Info: http://localhost:${port}/api/demo`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
