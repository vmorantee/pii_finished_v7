'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function MatchesPage() {
  const { data: matches } = useQuery({ queryKey: ['matches'], queryFn: () => api.applicantMatches?.() || Promise.resolve([]) });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-white">Recommended Internships</h1>
        <p className="text-slate-400 mt-2">Personalized matches based on your skills and experience</p>
      </div>

      <div className="space-y-4">
        {matches?.map((m: any, idx: number) => (
          <div key={m.posting?.id} className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 p-6 hover:border-cyan-500/50 transition">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <span className="text-2xl font-bold text-cyan-400">#{idx + 1}</span>
                  <div className="h-10 w-10 overflow-hidden rounded-xl bg-slate-800 shrink-0 border border-white/5">
                    {m.posting?.company?.photoUrl ? (
                      <img src={m.posting.company.photoUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-xs font-black text-slate-500 bg-slate-900 uppercase">
                        {m.posting?.company?.companyName?.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col">
                    <h3 className="text-white font-semibold text-lg leading-tight">{m.posting?.title}</h3>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{m.posting?.company?.companyName}</span>
                  </div>
                </div>
                <p className="text-slate-400 text-sm mb-3">{m.posting?.description?.substring(0, 120)}...</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Match Score</p>
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                        style={{ width: `${m.score}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-cyan-400">{m.score.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
              <Link
                href={`/postings/${m.posting?.id}`}
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-black rounded-xl transition text-sm shadow-lg shadow-cyan-500/20"
              >
                Learn More →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {!matches || matches.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/30 rounded-lg border border-slate-700/50">
          <p className="text-slate-400 mb-2">No matches found yet</p>
          <p className="text-slate-500 text-sm">Complete your profile to get personalized recommendations</p>
        </div>
      ) : null}
    </div>
  );
}
