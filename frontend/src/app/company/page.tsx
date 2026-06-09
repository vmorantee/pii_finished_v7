'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function CompanyPage() {
  const { data: company } = useQuery({ queryKey: ['company-profile'], queryFn: () => api.companyProfile?.() || Promise.resolve(null) });
  const { data: postings } = useQuery({ queryKey: ['company-postings'], queryFn: () => api.listPostings?.() || Promise.resolve([]) });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-white">Company Dashboard</h1>
        <p className="text-slate-400 mt-2">Manage your internship programs and applicants</p>
      </div>

      {company && (
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 p-8">
            <h2 className="text-2xl font-bold text-white mb-2">{company.user?.name}</h2>
            <p className="text-slate-400 mb-4">{company.industry}</p>
            <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">{company.description || 'Add a company description'}</p>
          </div>
          <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 border border-cyan-500/20 rounded-lg p-6 flex flex-col justify-center">
            <p className="text-slate-400 text-sm mb-2">Active Positions</p>
            <p className="text-4xl font-bold text-cyan-400">{postings?.filter((p: any) => p.status === 'OPEN').length || 0}</p>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white text-xl font-semibold">Recent Postings</h2>
          <Link href="/postings" className="text-cyan-400 hover:text-cyan-300 text-sm font-medium">
            Manage All →
          </Link>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {postings?.slice(0, 4).map((p: any) => (
            <div key={p.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 p-6 hover:border-cyan-500/50 transition">
              <h3 className="text-white font-semibold text-lg mb-2">{p.title}</h3>
              <p className="text-slate-400 text-sm mb-4 line-clamp-2">{p.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  p.status === 'OPEN' ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400'
                }`}>
                  {p.status}
                </span>
                <span className="text-xs text-slate-400">{p.capacity || 0} spots</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}