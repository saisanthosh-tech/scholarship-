import express, { Request, Response, Router } from 'express';
import { db } from '../services/mockDatabase';

const router = Router();

// Get all scholarships with filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { major, minAmount, maxAmount, state, country } = req.query;
    const parsedMinAmount = minAmount !== undefined ? Number(minAmount) : undefined;
    const parsedMaxAmount = maxAmount !== undefined ? Number(maxAmount) : undefined;

    if (parsedMinAmount !== undefined && !Number.isFinite(parsedMinAmount)) {
      return res.status(400).json({ error: 'minAmount must be a valid number' });
    }

    if (parsedMaxAmount !== undefined && !Number.isFinite(parsedMaxAmount)) {
      return res.status(400).json({ error: 'maxAmount must be a valid number' });
    }

    let scholarships = db.getAllScholarships();

    // Filter by major
    if (major) {
      scholarships = scholarships.filter((s) =>
        s.eligibility.majors?.some((m) => m.toLowerCase().includes((major as string).toLowerCase()))
      );
    }

    // Filter by amount range
    if (parsedMinAmount !== undefined) {
      scholarships = scholarships.filter((s) => s.amount >= parsedMinAmount);
    }
    if (parsedMaxAmount !== undefined) {
      scholarships = scholarships.filter((s) => s.amount <= parsedMaxAmount);
    }

    // Filter by state
    if (state) {
      scholarships = scholarships.filter((s) =>
        !s.eligibility.states || s.eligibility.states.includes((state as string).toUpperCase())
      );
    }

    // Filter by country
    if (country) {
      scholarships = scholarships.filter((s) =>
        s.country.toLowerCase() === (country as string).toLowerCase()
      );
    }

    // Sort by amount descending
    scholarships.sort((a, b) => b.amount - a.amount);

    res.json(scholarships);
  } catch (error) {
    console.error('Error fetching scholarships:', error);
    res.status(500).json({ error: 'Failed to fetch scholarships' });
  }
});

// Get single scholarship details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const scholarship = db.getScholarshipById(id);

    if (!scholarship) {
      return res.status(404).json({ error: 'Scholarship not found' });
    }

    res.json(scholarship);
  } catch (error) {
    console.error('Error fetching scholarship:', error);
    res.status(500).json({ error: 'Failed to fetch scholarship' });
  }
});

export default router;
