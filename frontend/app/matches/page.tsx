'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';
import { MatchResult, matchAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { BookOpen, Award, Clock, Target, TrendingUp, Globe, RefreshCcw, ExternalLink, Link as LinkIcon } from 'lucide-react';

export default function MatchesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterMinMatch, setFilterMinMatch] = useState(0);
  const [filterCountry, setFilterCountry] = useState('all');

  const COUNTRY_FLAGS: Record<string, string> = {
    'United States': '🇺🇸', 'India': '🇮🇳', 'United Kingdom': '🇬🇧', 'Canada': '🇨🇦',
    'Australia': '🇦🇺', 'Germany': '🇩🇪', 'Japan': '🇯🇵', 'South Korea': '🇰🇷',
    'Nigeria': '🇳🇬', 'South Africa': '🇿🇦',
  };

  const CURRENCY_SYMBOLS: Record<string, string> = {
    'USD': '$', 'INR': '₹', 'GBP': '£', 'CAD': 'C$', 'AUD': 'A$',
    'EUR': '€', 'JPY': '¥', 'KRW': '₩', 'NGN': '₦', 'ZAR': 'R',
  };

  const formatAmount = (amount: number, currency: string) => {
    const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';
    return `${symbol}${amount.toLocaleString()}`;
  };

  const normalizeApplicationUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
  };

  const getHostFromUrl = (url: string) => {
    try {
      return new URL(normalizeApplicationUrl(url)).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  const daysUntilDeadline = (deadline: string) => {
    const target = new Date(deadline);
    if (Number.isNaN(target.getTime())) return null;
    return Math.ceil((target.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  };

  const fetchMatches = async () => {
    try {
      const response = await matchAPI.getMatches();
      setMatches(response.data.matches || []);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to load matches';
      if (errorMsg.includes('Profile not found')) {
        toast.error('Please complete your profile first');
        router.push('/profile');
      } else {
        console.error('Error loading matches:', error);
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchMatches();
  }, [user, router]);

  const regenerateMatches = async () => {
    setRefreshing(true);
    try {
      await matchAPI.generateMatches();
      await fetchMatches();
      toast.success('Matches refreshed');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to refresh matches';
      toast.error(message);
      setRefreshing(false);
    }
  };

  const filteredMatches = matches
    .filter((m) => m.matchPercentage >= filterMinMatch)
    .filter((m) => filterCountry === 'all' || m.country === filterCountry);

  const availableCountries = Array.from(new Set(matches.map((m) => m.country))).sort();

  const getMatchColor = (percentage: number) => {
    if (percentage >= 85) return 'text-green-600';
    if (percentage >= 70) return 'text-blue-600';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const getMatchBgColor = (percentage: number) => {
    if (percentage >= 85) return 'from-green-50 to-emerald-50';
    if (percentage >= 70) return 'from-blue-50 to-indigo-50';
    if (percentage >= 50) return 'from-yellow-50 to-orange-50';
    return 'from-gray-50 to-slate-50';
  };

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-lg">
                <Target size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Your Scholarship Matches</h1>
                <p className="text-gray-600">
                  {filteredMatches.length} scholarships matched to your profile
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={regenerateMatches}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-70"
            >
              <RefreshCcw size={16} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh Matches'}
            </button>
          </div>
        </div>

        {/* Filter Section */}
        {matches.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Filter by Match Quality
                </label>
                <div className="flex gap-2 flex-wrap">
                  {[0, 50, 70, 85].map((threshold) => (
                    <button
                      key={threshold}
                      onClick={() => setFilterMinMatch(threshold)}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                        filterMinMatch === threshold
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {threshold === 0 ? 'All' : `${threshold}%+`}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Globe size={14} className="inline mr-1" />
                  Filter by Country
                </label>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setFilterCountry('all')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      filterCountry === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    🌍 All
                  </button>
                  {availableCountries.map((c) => (
                    <button
                      key={c}
                      onClick={() => setFilterCountry(c)}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                        filterCountry === c
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {COUNTRY_FLAGS[c] || '🌍'} {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center h-96">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
            <p className="text-gray-600 text-lg">Finding perfect scholarships for you...</p>
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <BookOpen size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">No matches found</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {matches.length === 0
                ? 'Complete your profile with detailed information to get personalized scholarship recommendations'
                : 'No scholarships match your current filter. Try adjusting your preferences.'}
            </p>
            {matches.length === 0 && (
              <button
                onClick={() => router.push('/profile')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
              >
                Complete Your Profile
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredMatches.map((match, index) => {
              const daysLeft = daysUntilDeadline(match.deadline);
              const applicationHref = normalizeApplicationUrl(match.applicationUrl);
              return (<div
                key={`${match.scholarshipId}-${index}`}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden border-l-4 border-blue-600"
              >
                <div className="flex flex-col md:flex-row gap-6 p-6">
                  {/* Match Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
                            #{index + 1} Match
                          </span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-1">
                          {match.scholarshipName}
                        </h2>
                        <p className="text-sm text-gray-600 mb-1">{match.organization}</p>
                        <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 text-xs font-medium px-2 py-1 rounded-full">
                          {COUNTRY_FLAGS[match.country] || '🌍'} {match.country}
                        </span>
                      </div>
                    </div>

                    {/* Key Info Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 pb-6 border-b border-gray-200">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Award Amount</p>
                        <p className="text-2xl font-bold text-green-600">
                          {formatAmount(match.amount, match.currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Deadline</p>
                        <p className="flex items-center gap-2 text-gray-900 font-semibold">
                          <Clock size={16} className="text-red-500" />
                          {daysLeft === null ? 'TBD' : new Date(match.deadline).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Days Until Deadline</p>
                        <p className="text-lg font-bold text-orange-600">
                          {daysLeft === null ? 'Unknown' : daysLeft < 0 ? 'Closed' : `${daysLeft} days`}
                        </p>
                      </div>
                    </div>

                    <div className="mb-5 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 mb-2">Official Scholarship Website</p>
                      <a
                        href={applicationHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-900 font-medium break-all"
                      >
                        <LinkIcon size={15} />
                        {getHostFromUrl(match.applicationUrl)}
                      </a>
                    </div>

                    {/* Match Reasons */}
                    {match.matchReasons && match.matchReasons.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-3">Why this match:</p>
                        <div className="space-y-2">
                          {match.matchReasons.map((reason, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-1">
                                <Award size={16} className="text-blue-600" />
                              </div>
                              <p className="text-sm text-gray-700">{reason}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Match Percentage & Action */}
                  <div className={`flex flex-col items-center justify-center bg-gradient-to-br ${getMatchBgColor(match.matchPercentage)} rounded-lg p-8 md:w-48 md:flex-shrink-0`}>
                    <div className="relative w-32 h-32 mb-6">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="#e5e7eb"
                          strokeWidth="6"
                          fill="none"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="6"
                          fill="none"
                          strokeDasharray={`${(2 * Math.PI * 56 * match.matchPercentage) / 100} ${2 * Math.PI * 56}`}
                          strokeLinecap="round"
                          className={getMatchColor(match.matchPercentage)}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <p className={`text-4xl font-bold ${getMatchColor(match.matchPercentage)}`}>
                            {match.matchPercentage}%
                          </p>
                          <p className="text-xs text-gray-600 mt-1">Match Score</p>
                        </div>
                      </div>
                    </div>

                    <a
                      href={applicationHref}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition text-center inline-flex items-center justify-center gap-2"
                    >
                      Apply Now
                      <ExternalLink size={15} />
                    </a>
                  </div>
                </div>
              </div>
            );})}
          </div>
        )}

        {/* Summary Stats */}
        {matches.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <TrendingUp size={32} className="mx-auto text-green-600 mb-3" />
              <p className="text-sm text-gray-600 mb-1">Total Potential</p>
               <p className="text-3xl font-bold text-gray-900">
                ${matches.reduce((sum, m) => {
                  if (m.currency === 'USD') return sum + m.amount;
                  return sum;
                }, 0).toLocaleString()} USD+
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <Award size={32} className="mx-auto text-blue-600 mb-3" />
              <p className="text-sm text-gray-600 mb-1">Excellent Matches</p>
              <p className="text-3xl font-bold text-gray-900">
                {matches.filter((m) => m.matchPercentage >= 85).length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <Clock size={32} className="mx-auto text-orange-600 mb-3" />
              <p className="text-sm text-gray-600 mb-1">Urgent Deadlines</p>
              <p className="text-3xl font-bold text-gray-900">
                {matches.filter((m) => {
                  const daysLeft = daysUntilDeadline(m.deadline);
                  return daysLeft !== null && daysLeft <= 30 && daysLeft > 0;
                }).length}
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
