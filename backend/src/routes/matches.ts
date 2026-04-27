import express, { Request, Response, Router } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../services/mockDatabase';
import { scholarshipMatcher } from '../services/scholarshipMatcherAlgorithm';

const router = Router();

// Get matches for logged-in user
router.get('/', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET || 'dev-secret-key'
    );
    const userId = decoded.userId;

    // Get user profile
    const profile = db.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found. Please complete your profile first.' });
    }

    // Get all scholarships
    const allScholarships = db.getAllScholarships();

    // Calculate matches
    const matches = scholarshipMatcher.calculateMatches(profile, allScholarships);

    res.json({
      count: matches.length,
      matches: matches,
    });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Error fetching matches:', error);
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// Trigger matching algorithm
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET || 'dev-secret-key'
    );
    const userId = decoded.userId;

    // Get user profile
    const profile = db.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found. Please complete your profile first.' });
    }

    // Get all scholarships
    const allScholarships = db.getAllScholarships();

    // Calculate matches
    const matches = scholarshipMatcher.calculateMatches(profile, allScholarships);

    res.json({
      message: `Found ${matches.length} matching scholarships! 🎯`,
      matches: matches.slice(0, 20), // Return top 20
      totalMatches: matches.length,
    });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Error generating matches:', error);
    res.status(500).json({ error: 'Failed to generate matches' });
  }
});

// Get analytics dashboard
router.get('/analytics/dashboard', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET || 'dev-secret-key'
    );
    const userId = decoded.userId;

    const profile = db.getProfile(userId);
    const applications = db.getApplicationsByUserId(userId);
    const allScholarships = db.getAllScholarships();

    if (!profile) {
      return res.json({
        totalMatches: 0,
        highQualityMatches: 0,
        applicationsSubmitted: applications.filter((a) => a.status === 'submitted').length,
        totalPotentialMoney: 0,
        recentMatches: [],
        needsProfile: true,
      });
    }

    const matches = scholarshipMatcher.calculateMatches(profile, allScholarships);

    const highQualityMatches = matches.filter((m) => m.matchPercentage >= 80).length;
    const applicationsSubmitted = applications.filter((a) => a.status === 'submitted').length;
    const totalPotentialMoney = matches.reduce((sum, m) => sum + m.amount, 0);

    res.json({
      totalMatches: matches.length,
      highQualityMatches,
      applicationsSubmitted,
      totalPotentialMoney,
      recentMatches: matches.slice(0, 5),
      needsProfile: false,
    });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

export default router;
