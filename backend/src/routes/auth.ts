import express, { Request, Response, Router } from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../services/mockDatabase';

const router = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATE_REGEX = /^[A-Za-z]{2}$/;

const normalizeString = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

const parseList = (value: unknown): string[] | undefined => {
  if (!value || typeof value !== 'string') return undefined;
  const items = value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
};

const parseOptionalNumber = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

// Register endpoint
router.post('/register', async (req: Request, res: Response) => {
  try {
    const email = normalizeString(req.body?.email).toLowerCase();
    const password = normalizeString(req.body?.password);
    const firstName = normalizeString(req.body?.firstName);
    const lastName = normalizeString(req.body?.lastName);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Hash password
    const passwordHash = await bcryptjs.hash(password, 10);

    // Create user in mock database
    const user = db.createUser(email, passwordHash, firstName, lastName);
    const userId = user.id;

    // Create student profile
    db.createOrUpdateProfile(userId, { user_id: userId });

    // Generate JWT
    const token = jwt.sign(
      { userId, email },
      process.env.JWT_SECRET || 'dev-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      userId,
      email,
      token,
      firstName,
      lastName,
      message: 'Registration successful! 🎉',
    });
  } catch (error: any) {
    if (error.message === 'Email already registered') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
router.post('/login', async (req: Request, res: Response) => {
  try {
    const email = normalizeString(req.body?.email).toLowerCase();
    const password = normalizeString(req.body?.password);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    // Get user from mock database
    const user = db.getUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Compare password
    const passwordMatch = await bcryptjs.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'dev-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      userId: user.id,
      email: user.email,
      token,
      firstName: user.first_name,
      lastName: user.last_name,
      message: 'Login successful! 🚀',
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Update profile endpoint
router.post('/profile', async (req: Request, res: Response) => {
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

    const gpa = parseOptionalNumber(req.body?.gpa);
    const highSchool = normalizeString(req.body?.highSchool);
    const graduationYear = parseOptionalNumber(req.body?.graduationYear);
    const extracurriculars = parseList(req.body?.extracurriculars);
    const interests = parseList(req.body?.interests);
    const majorInterest = normalizeString(req.body?.majorInterest);
    const ethnicity = normalizeString(req.body?.ethnicity);
    const firstGenCollege = typeof req.body?.firstGenCollege === 'boolean' ? req.body.firstGenCollege : undefined;
    const incomeBracket = normalizeString(req.body?.incomeBracket);
    const stateRaw = normalizeString(req.body?.state);
    const state = stateRaw ? stateRaw.toUpperCase() : undefined;
    const country = normalizeString(req.body?.country);
    const firstName = normalizeString(req.body?.firstName);
    const lastName = normalizeString(req.body?.lastName);

    if (gpa !== undefined && (gpa < 0 || gpa > 4)) {
      return res.status(400).json({ error: 'GPA must be between 0 and 4' });
    }

    if (graduationYear !== undefined) {
      const currentYear = new Date().getFullYear();
      if (graduationYear < currentYear - 1 || graduationYear > currentYear + 10) {
        return res.status(400).json({ error: 'Graduation year is out of valid range' });
      }
    }

    if (state && !STATE_REGEX.test(state)) {
      return res.status(400).json({ error: 'State must be a 2-letter code (e.g., CA)' });
    }

    // Update user basic info
    const user = db.getUserById(userId);
    if (user) {
      db.updateUser(userId, {
        first_name: firstName || user.first_name,
        last_name: lastName || user.last_name,
        gpa: gpa ?? user.gpa,
        high_school: highSchool || user.high_school,
        graduation_year: graduationYear ?? user.graduation_year,
      });
    }

    // Update student profile
    db.createOrUpdateProfile(userId, {
      user_id: userId,
      gpa,
      high_school: highSchool || undefined,
      graduation_year: graduationYear,
      extracurriculars,
      interests,
      major_interest: majorInterest || undefined,
      ethnicity: ethnicity || undefined,
      first_gen_college: firstGenCollege,
      income_bracket: incomeBracket || undefined,
      state,
      country: country || undefined,
      updated_at: new Date().toISOString(),
    });

    res.json({ message: 'Profile updated successfully! ✨' });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Profile update failed' });
  }
});

// Get current profile endpoint
router.get('/profile', async (req: Request, res: Response) => {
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

    const user = db.getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const profile = db.getProfile(userId);

    res.json({
      user: {
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        email: user.email,
      },
      profile: profile || { user_id: userId },
    });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

export default router;
