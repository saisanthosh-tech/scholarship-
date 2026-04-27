'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';
import { authAPI, scholarshipAPI, ScholarshipRecord } from '@/lib/api';
import toast from 'react-hot-toast';
import { User, Book, Target } from 'lucide-react';

interface ProfileFormData {
  firstName: string;
  lastName: string;
  gpa: string;
  highSchool: string;
  graduationYear: number;
  majorInterest: string;
  extracurriculars: string;
  interests: string;
  ethnicity: string;
  firstGenCollege: boolean;
  incomeBracket: string;
  state: string;
  country: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [countries, setCountries] = useState<string[]>([]);
  const [formData, setFormData] = useState<ProfileFormData>({
    firstName: '',
    lastName: '',
    gpa: '',
    highSchool: '',
    graduationYear: new Date().getFullYear() + 1,
    majorInterest: '',
    extracurriculars: '',
    interests: '',
    ethnicity: '',
    firstGenCollege: false,
    incomeBracket: '',
    state: '',
    country: '',
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const loadPageData = async () => {
      try {
        const [profileResponse, scholarshipsResponse] = await Promise.all([
          authAPI.getProfile(),
          scholarshipAPI.getAll(),
        ]);

        const profile = profileResponse.data.profile;
        const profileUser = profileResponse.data.user;
        const scholarshipCountries = Array.from(
          new Set(
            scholarshipsResponse.data
              .map((scholarship: ScholarshipRecord) => scholarship.country)
              .filter(Boolean)
          )
        ).sort((a, b) => a.localeCompare(b));

        setCountries(scholarshipCountries);
        setFormData((prev) => ({
          ...prev,
          firstName: profileUser.firstName || '',
          lastName: profileUser.lastName || '',
          gpa: profile.gpa !== undefined ? String(profile.gpa) : '',
          highSchool: profile.high_school || '',
          graduationYear: profile.graduation_year || prev.graduationYear,
          majorInterest: profile.major_interest || '',
          extracurriculars: profile.extracurriculars?.join(', ') || '',
          interests: profile.interests?.join(', ') || '',
          ethnicity: profile.ethnicity || '',
          firstGenCollege: Boolean(profile.first_gen_college),
          incomeBracket: profile.income_bracket || '',
          state: profile.state || '',
          country: profile.country || '',
        }));
      } catch (error: any) {
        const message = error.response?.data?.error || 'Failed to load profile';
        toast.error(message);
      } finally {
        setInitialLoading(false);
      }
    };

    loadPageData();
  }, [user, router]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : name === 'graduationYear'
          ? parseInt(value || String(new Date().getFullYear() + 1), 10)
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const majorInterest = formData.majorInterest.trim();
    const state = formData.state.trim().toUpperCase();
    const gpaNum = Number(formData.gpa);
    const currentYear = new Date().getFullYear();

    if (!Number.isFinite(gpaNum) || gpaNum < 0 || gpaNum > 4) {
      toast.error('Please enter a valid GPA (0 to 4)');
      return;
    }

    if (!majorInterest) {
      toast.error('Please enter your intended major');
      return;
    }

    if (formData.graduationYear < currentYear - 1 || formData.graduationYear > currentYear + 10) {
      toast.error('Please enter a valid graduation year');
      return;
    }

    if (state && !/^[A-Z]{2}$/.test(state)) {
      toast.error('State must be a 2-letter code (e.g., CA)');
      return;
    }

    setLoading(true);

    try {
      await authAPI.updateProfile({
        ...formData,
        gpa: gpaNum,
        majorInterest,
        state,
        extracurriculars: formData.extracurriculars
          ? formData.extracurriculars.split(',').map((e) => e.trim()).filter(Boolean).join(',')
          : '',
        interests: formData.interests
          ? formData.interests.split(',').map((i) => i.trim()).filter(Boolean).join(',')
          : '',
      });
      toast.success('Profile updated successfully! ✨');
      setTimeout(() => router.push('/matches'), 1000);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update profile';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  if (initialLoading) {
    return (
      <main className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-md p-8 flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <p className="text-gray-600">Loading your profile...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Profile</h1>
          <p className="text-gray-600">
            Complete your profile to get better scholarship matches
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Info Section */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User size={24} className="text-blue-600" />
                Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Academic Section */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Book size={24} className="text-indigo-600" />
                Academic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    GPA
                  </label>
                  <input
                    type="number"
                    name="gpa"
                    min="0"
                    max="4"
                    step="0.01"
                    value={formData.gpa}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="3.8"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    High School
                  </label>
                  <input
                    type="text"
                    name="highSchool"
                    value={formData.highSchool}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Your High School"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Graduation Year
                  </label>
                  <input
                    type="number"
                    name="graduationYear"
                    min="2024"
                    max="2030"
                    value={formData.graduationYear}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Major Interest
                  </label>
                  <input
                    type="text"
                    name="majorInterest"
                    value={formData.majorInterest}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Computer Science"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Interests Section */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Target size={24} className="text-purple-600" />
                Interests & Activities
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Extracurricular Activities
                </label>
                <textarea
                  name="extracurriculars"
                  value={formData.extracurriculars}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Debate Team, Robotics Club, Volunteer Work"
                />
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interests
                </label>
                <textarea
                  name="interests"
                  value={formData.interests}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., STEM, Business, Arts, Community Service"
                />
              </div>
            </div>

            {/* Demographics Section */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Demographics & Location</h2>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Your Country</option>
                  {countries.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ethnicity
                  </label>
                  <input
                    type="text"
                    name="ethnicity"
                    value={formData.ethnicity}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., CA, NY"
                    maxLength={2}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Income Bracket
                </label>
                <select
                  name="incomeBracket"
                  value={formData.incomeBracket}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Income Bracket</option>
                  <option value="<30k">Under $30,000</option>
                  <option value="30k-60k">$30,000 - $60,000</option>
                  <option value="60k-100k">$60,000 - $100,000</option>
                  <option value=">100k">Over $100,000</option>
                </select>
              </div>

              <div className="mt-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="firstGenCollege"
                    checked={formData.firstGenCollege}
                    onChange={handleChange}
                    className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    First generation college student
                  </span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition"
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
