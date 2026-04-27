'use client';

import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface MatchResult {
  scholarshipId: string;
  scholarshipName: string;
  matchPercentage: number;
  matchReasons: string[];
  amount: number;
  currency: string;
  country: string;
  organization: string;
  deadline: string;
  applicationUrl: string;
}

export interface ScholarshipRecord {
  id: string;
  name: string;
  organization: string;
  amount: number;
  currency: string;
  country: string;
  description: string;
  deadline: string;
  application_url: string;
}

export interface ProfileResponse {
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  profile: {
    user_id: string;
    gpa?: number;
    high_school?: string;
    graduation_year?: number;
    extracurriculars?: string[];
    interests?: string[];
    major_interest?: string;
    ethnicity?: string;
    first_gen_college?: boolean;
    income_bracket?: string;
    state?: string;
    country?: string;
  };
}

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (email: string, password: string, firstName: string, lastName: string) =>
    api.post('/auth/register', { email, password, firstName, lastName }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getProfile: () =>
    api.get<ProfileResponse>('/auth/profile'),
  updateProfile: (profileData: any) =>
    api.post('/auth/profile', profileData),
};

// Scholarship endpoints
export const scholarshipAPI = {
  getAll: (filters?: any) =>
    api.get<ScholarshipRecord[]>('/scholarships', { params: filters }),
  getById: (id: string) =>
    api.get(`/scholarships/${id}`),
};

// Match endpoints
export const matchAPI = {
  getMatches: () =>
    api.get('/matches'),
  generateMatches: () =>
    api.post('/matches/generate'),
  getDashboard: () =>
    api.get('/matches/analytics/dashboard'),
};
