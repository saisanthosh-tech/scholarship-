'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/authStore';
import { usePathname } from 'next/navigation';
import { Menu, X, LogOut, BarChart3 } from 'lucide-react';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const isActive = (href: string) => pathname === href;

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-blue-700 to-sky-700 text-white shadow-lg border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 font-bold text-xl">
            <BarChart3 size={28} />
            <span>ScholarMatch</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link href="/dashboard" className={`transition px-3 py-2 rounded-lg ${isActive('/dashboard') ? 'bg-white/20 text-white' : 'hover:bg-white/10'}`}>
                  Dashboard
                </Link>
                <Link href="/matches" className={`transition px-3 py-2 rounded-lg ${isActive('/matches') ? 'bg-white/20 text-white' : 'hover:bg-white/10'}`}>
                  Matches
                </Link>
                <Link href="/scholarships" className={`transition px-3 py-2 rounded-lg ${isActive('/scholarships') ? 'bg-white/20 text-white' : 'hover:bg-white/10'}`}>
                  Scholarships
                </Link>
                <Link href="/profile" className={`transition px-3 py-2 rounded-lg ${isActive('/profile') ? 'bg-white/20 text-white' : 'hover:bg-white/10'}`}>
                  Profile
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-blue-100 transition">
                  Login
                </Link>
                <Link href="/scholarships" className={`transition px-3 py-2 rounded-lg ${isActive('/scholarships') ? 'bg-white/20 text-white' : 'hover:bg-white/10'}`}>
                  Scholarships
                </Link>
                <Link
                  href="/register"
                  className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 rounded-md hover:bg-white/10" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className={`block px-4 py-2 rounded transition ${isActive('/dashboard') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/matches"
                  className={`block px-4 py-2 rounded transition ${isActive('/matches') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  onClick={() => setIsOpen(false)}
                >
                  Matches
                </Link>
                <Link
                  href="/scholarships"
                  className={`block px-4 py-2 rounded transition ${isActive('/scholarships') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  onClick={() => setIsOpen(false)}
                >
                  Scholarships
                </Link>
                <Link
                  href="/profile"
                  className={`block px-4 py-2 rounded transition ${isActive('/profile') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  onClick={() => setIsOpen(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 bg-red-500 hover:bg-red-600 rounded transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block px-4 py-2 hover:bg-white/10 rounded transition"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/scholarships"
                  className={`block px-4 py-2 rounded transition ${isActive('/scholarships') ? 'bg-white/20' : 'hover:bg-white/10'}`}
                  onClick={() => setIsOpen(false)}
                >
                  Scholarships
                </Link>
                <Link
                  href="/register"
                  className="block px-4 py-2 bg-white text-blue-700 rounded-lg font-semibold transition"
                  onClick={() => setIsOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
