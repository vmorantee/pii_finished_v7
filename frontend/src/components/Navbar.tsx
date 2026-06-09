"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { AuthUser } from '@/lib/api';

export default function Navbar() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const loadUser = () => {
      const saved = window.localStorage.getItem('sdceUser');
      if (saved) {
        try {
          setUser(JSON.parse(saved));
        } catch (e) {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };
    
    loadUser();
    
    window.addEventListener('auth-change', loadUser);
    return () => window.removeEventListener('auth-change', loadUser);
  }, []);

  function logout() {
    window.localStorage.removeItem('sdceUser');
    window.localStorage.removeItem('sdceToken');
    window.dispatchEvent(new Event('auth-change'));
    setUser(null);
    window.location.href = '/';
  }

  const links = user?.role === 'APPLICANT'
    ? [
      ['/profile', 'Profile'],
      ['/matches', 'Matches'],
      ['/applications', 'Applications'],
      ['/portfolio', 'Portfolio'],
    ]
    : user?.role === 'COMPANY'
      ? [
        ['/profile', 'Profile'],
        ['/company', 'Company'],
        ['/pipeline', 'Pipeline'],
        ['/postings', 'Postings'],
      ]
      : user?.role === 'ADMIN'
        ? [
          ['/admin', 'Stats'],
          ['/accounts', 'Accounts'],
        ]
        : [
          ['/', 'Home'],
        ];

  return (
    <div className="flex justify-center p-4 sticky top-0 z-50 pointer-events-none">
      <nav className="pointer-events-auto rounded-full border border-white/10 bg-slate-950/85 px-4 py-2 shadow-xl shadow-black/40 backdrop-blur-md">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Link className="text-sm font-black tracking-tight text-white hover:text-cyan-300 transition px-2" href="/">
            SDCE Internships
          </Link>
          <div className="flex flex-wrap items-center gap-1 md:ml-4">
            {links.map(([href, label]) => (
              <Link
                key={String(href)}
                href={String(href)}
                className="rounded-full px-3 py-1.5 text-sm font-bold text-slate-300 hover:bg-white/10 hover:text-white transition"
              >
                {label}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center ml-2 gap-2 border-l border-white/10 pl-3">
                <span className="rounded-full bg-cyan-900/40 border border-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-300">
                  {user.role}
                </span>
                <button
                  onClick={logout}
                  className="rounded-full bg-rose-500/10 px-3 py-1.5 text-sm font-bold text-rose-300 hover:bg-rose-500/20 transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center ml-2 border-l border-white/10 pl-3">
                <Link
                  href="/"
                  className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold text-white hover:bg-white/20 transition"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
