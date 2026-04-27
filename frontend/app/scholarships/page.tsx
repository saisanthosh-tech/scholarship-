'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { scholarshipAPI, ScholarshipRecord } from '@/lib/api';
import toast from 'react-hot-toast';
import { ExternalLink, Search, Globe, Banknote } from 'lucide-react';

export default function ScholarshipsPage() {
  const [loading, setLoading] = useState(true);
  const [scholarships, setScholarships] = useState<ScholarshipRecord[]>([]);
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [minAmount, setMinAmount] = useState('');

  useEffect(() => {
    const loadScholarships = async () => {
      try {
        const response = await scholarshipAPI.getAll();
        setScholarships(response.data || []);
      } catch (error: any) {
        const message = error.response?.data?.error || 'Failed to load scholarships';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    loadScholarships();
  }, []);

  const countries = useMemo(
    () => Array.from(new Set(scholarships.map((s) => s.country))).sort((a, b) => a.localeCompare(b)),
    [scholarships]
  );

  const filteredScholarships = useMemo(() => {
    const min = Number(minAmount);

    return scholarships
      .filter((s) => country === 'all' || s.country === country)
      .filter((s) => {
        if (!Number.isFinite(min) || min <= 0) return true;
        return s.amount >= min;
      })
      .filter((s) => {
        if (!search.trim()) return true;
        const query = search.trim().toLowerCase();
        return (
          s.name.toLowerCase().includes(query) ||
          s.organization.toLowerCase().includes(query) ||
          s.country.toLowerCase().includes(query)
        );
      });
  }, [scholarships, country, minAmount, search]);

  const formatAmount = (amount: number, currency: string) => {
    const symbols: Record<string, string> = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      INR: '₹',
      AUD: 'A$',
      CAD: 'C$',
      JPY: '¥',
      KRW: '₩',
      NGN: '₦',
      ZAR: 'R',
    };

    return `${symbols[currency] || `${currency} `}${amount.toLocaleString()}`;
  };

  const normalizeUrl = (url: string) => {
    if (!url) return '#';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
  };

  const hostFromUrl = (url: string) => {
    try {
      return new URL(normalizeUrl(url)).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Scholarship Explorer</h1>
          <p className="text-gray-600 mt-2">Browse all scholarships and jump directly to official websites.</p>
        </div>

        <section className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Search</label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Scholarship, organization, country"
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Country</label>
              <div className="relative">
                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Countries</option>
                  {countries.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Minimum Amount</label>
              <div className="relative">
                <Banknote size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  min="0"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  placeholder="e.g. 10000"
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-gray-600">Loading scholarships...</div>
        ) : filteredScholarships.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-gray-600">
            No scholarships matched these filters.
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredScholarships.map((scholarship) => (
              <article key={scholarship.id} className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-gray-900">{scholarship.name}</h2>
                  <p className="text-sm text-gray-600">{scholarship.organization}</p>
                </div>
                <p className="text-gray-700 text-sm mb-4">{scholarship.description}</p>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Amount</p>
                    <p className="text-lg font-bold text-green-600">
                      {formatAmount(scholarship.amount, scholarship.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Country</p>
                    <p className="text-sm font-medium text-gray-900">{scholarship.country}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Deadline</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(scholarship.deadline).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Website</p>
                    <p className="text-sm font-medium text-blue-700 break-all">{hostFromUrl(scholarship.application_url)}</p>
                  </div>
                </div>

                <a
                  href={normalizeUrl(scholarship.application_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  Visit Scholarship Site
                  <ExternalLink size={15} />
                </a>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
