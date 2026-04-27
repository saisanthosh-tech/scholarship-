'use client';

import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/authStore';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, TrendingUp } from 'lucide-react';

export default function Home() {
  const { user } = useAuthStore();
  const router = useRouter();

  return (
    <main className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 min-h-screen">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center space-y-6 mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
            <Sparkles size={16} />
            <span>AI-Powered Scholarship Matching</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
            Unlock <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              $188 Billion
            </span> in Scholarships
          </h1>

          <p className="text-xl text-gray-700 max-w-2xl mx-auto">
            ScholarMatch uses AI to connect high school students with scholarships they actually qualify for. Never waste hours searching again.
          </p>

          <div className="flex gap-4 justify-center pt-4">
            {user ? (
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition"
              >
                Go to Dashboard
                <ArrowRight size={20} />
              </button>
            ) : (
              <>
                <Link
                  href="/register"
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition"
                >
                  Get Started Free
                  <ArrowRight size={20} />
                </Link>
                <Link
                  href="/login"
                  className="flex items-center gap-2 bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold border-2 border-blue-600 hover:bg-blue-50 transition"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-8 py-12 border-y border-gray-200">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">$188B</div>
            <div className="text-gray-700">Unclaimed scholarships annually</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">90%</div>
            <div className="text-gray-700">Time saved vs manual search</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">10k+</div>
            <div className="text-gray-700">Scholarships available</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
          Why Choose ScholarMatch?
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: '🤖',
              title: 'AI-Powered Matching',
              description: 'Our algorithm matches you with scholarships based on your unique profile.',
            },
            {
              icon: '📊',
              title: 'Smart Analytics',
              description: 'See your success probability for each scholarship at a glance.',
            },
            {
              icon: '⏰',
              title: 'Deadline Tracking',
              description: 'Never miss an important deadline again with smart reminders.',
            },
            {
              icon: '💡',
              title: 'Personalized Tips',
              description: 'Get AI-generated advice for your scholarship applications.',
            },
            {
              icon: '🎯',
              title: 'Targeted Matches',
              description: 'Only see scholarships where you have a real chance of winning.',
            },
            {
              icon: '🚀',
              title: 'Application Tracking',
              description: 'Track your progress from discovery to acceptance.',
            },
          ].map((feature, i) => (
            <div key={i} className="bg-white p-8 rounded-lg shadow-lg hover:shadow-xl transition border-t-4 border-blue-600">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-700">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            How It Works
          </h2>

          <div className="space-y-8">
            {[
              {
                step: '1',
                title: 'Create Your Profile',
                description: 'Tell us about your GPA, interests, extracurriculars, and background.',
              },
              {
                step: '2',
                title: 'AI Analysis',
                description: 'Our algorithm analyzes thousands of scholarships in seconds.',
              },
              {
                step: '3',
                title: 'Get Matched',
                description: 'Receive personalized scholarships ranked by your likelihood to win.',
              },
              {
                step: '4',
                title: 'Apply & Track',
                description: 'Apply to scholarships and track your progress in one place.',
              },
            ].map((item, i) => (
              <div key={i} className="flex gap-6 items-start">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-700">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Find Your Scholarships?
          </h2>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of high school students already using ScholarMatch to unlock their college dreams.
          </p>
          {!user && (
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
            >
              Get Started Free
              <ArrowRight size={20} />
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
