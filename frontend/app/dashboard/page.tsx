'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowRight, Sparkles, BarChart3, Target } from 'lucide-react';
import { matchAPI } from '@/lib/api';

interface DashboardData {
  totalMatches: number;
  highQualityMatches: number;
  applicationsSubmitted: number;
  totalPotentialMoney: number;
  needsProfile: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardData>({
    totalMatches: 0,
    highQualityMatches: 0,
    applicationsSubmitted: 0,
    totalPotentialMoney: 0,
    needsProfile: true,
  });

  const estimatedProfileCompletion = useMemo(() => {
    if (stats.needsProfile) return 0;
    if (stats.totalMatches === 0) return 60;
    if (stats.totalMatches < 5) return 75;
    return 100;
  }, [stats]);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const loadDashboard = async () => {
      try {
        const response = await matchAPI.getDashboard();
        setStats(response.data);
      } catch (error: any) {
        const message = error.response?.data?.error || 'Failed to load dashboard analytics';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user, router]);

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow-lg p-8 mb-8">
          <h1 className="text-4xl font-bold mb-2">Welcome Back! 👋</h1>
          <p className="text-blue-100">
            {loading ? 'Loading your personalized insights...' : `You currently have ${stats.totalMatches} scholarship matches`}
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Find Matches */}
          <Link
            href="/matches"
            className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6 cursor-pointer border-l-4 border-blue-600"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Target size={24} className="text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Find Matches</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Discover scholarships matched to your profile using AI
            </p>
            <div className="flex items-center text-blue-600 font-semibold">
              View Matches <ArrowRight size={18} className="ml-2" />
            </div>
          </Link>

          {/* My Applications */}
          <Link
            href="/profile"
            className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6 cursor-pointer border-l-4 border-indigo-600"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Sparkles size={24} className="text-indigo-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">My Profile</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Complete your profile to get better scholarship recommendations
            </p>
            <div className="flex items-center text-indigo-600 font-semibold">
              Edit Profile <ArrowRight size={18} className="ml-2" />
            </div>
          </Link>

          {/* Statistics */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-600">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <BarChart3 size={24} className="text-purple-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Quick Stats</h2>
            </div>
            <div className="space-y-2">
              <p className="text-gray-600">
                <span className="font-semibold text-purple-600">{stats.totalMatches}</span> Scholarships Found
              </p>
              <p className="text-gray-600">
                <span className="font-semibold text-purple-600">{stats.applicationsSubmitted}</span> Applications
              </p>
              <p className="text-gray-600">
                <span className="font-semibold text-purple-600">Profile</span> {estimatedProfileCompletion}% Complete
              </p>
              <p className="text-gray-600">
                <span className="font-semibold text-purple-600">High-quality</span> {stats.highQualityMatches}
              </p>
              <p className="text-gray-600">
                <span className="font-semibold text-purple-600">Potential value</span>{' '}
                ${stats.totalPotentialMoney.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-white rounded-lg shadow-md p-8 mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">How ScholarMatch Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold text-lg">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Complete Profile</h3>
              <p className="text-gray-600 text-sm">
                Tell us about yourself, your achievements, and goals
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <span className="text-indigo-600 font-bold text-lg">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">AI Matching</h3>
              <p className="text-gray-600 text-sm">
                Our AI analyzes thousands of scholarships to find your matches
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <span className="text-purple-600 font-bold text-lg">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Apply & Win</h3>
              <p className="text-gray-600 text-sm">
                Apply to scholarships with higher chances of success
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
