"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, AuthUser } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { SkillTagRow, Badge, Panel } from '@/components/ui';
import { useEffect, useState } from 'react';

export default function PostingDetailPage() {
  const params = useParams();
  const postingId = params?.id as string;
  const queryClient = useQueryClient();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('sdceUser');
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved));
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const { data: posting, isLoading } = useQuery({
    queryKey: ['posting', postingId],
    queryFn: () => api.getPosting?.(postingId) || Promise.resolve(null),
    enabled: !!postingId,
  });

  const apply = useMutation({
    mutationFn: (motivation: string) => api.createApplication({ postingId, motivation }),
    onSuccess: () => {
      queryClient.invalidateQueries();
      alert('Application submitted successfully!');
    },
  });

  const deleteApplication = useMutation({
    mutationFn: (id: string) => api.deleteApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries();
      alert('Application withdrawn.');
    },
  });

  if (isLoading) return <div className="p-10 text-white animate-pulse text-center">Loading internship details...</div>;
  if (!posting) return <div className="p-10 text-white text-center">Internship not found.</div>;

  const myApplication = posting.applications?.find((app: any) => app.applicantProfileId === currentUser?.applicantProfileId);
  const hasApplied = !!myApplication;

  return (
    <main className="max-w-5xl mx-auto py-10 px-6 space-y-8 pb-32">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm font-bold text-slate-400 hover:text-white transition flex items-center gap-2">
          <span>←</span> Back to Dashboard
        </Link>
        {currentUser?.role === 'COMPANY' && currentUser.companyProfileId === posting.companyId && (
          <Link href="/postings" className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition underline">
            Edit this posting
          </Link>
        )}
      </div>

      <header className="bg-slate-900/50 rounded-3xl border border-white/10 p-8 shadow-2xl backdrop-blur-sm">
        <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
          <div className="h-24 w-24 overflow-hidden rounded-3xl bg-slate-800 shrink-0 border border-white/10 shadow-xl shadow-cyan-500/5">
            {posting.company?.photoUrl ? (
              <img alt={posting.company.companyName} className="h-full w-full object-cover" src={posting.company.photoUrl} />
            ) : (
              <div className="grid h-full w-full place-items-center text-3xl font-black text-slate-500 bg-gradient-to-br from-slate-800 to-slate-900 uppercase">
                {posting.company?.companyName?.slice(0, 1)}
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-black tracking-tight text-white">{posting.title}</h1>
              <Badge>{posting.status}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-300">
              <Link href={`/company/${posting.companyId}`} className="font-bold text-cyan-400 hover:underline">
                {posting.company?.companyName}
              </Link>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">📍</span>
                <span>{posting.location || 'Not specified'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">💰</span>
                <span className="text-emerald-400 font-bold">{posting.salaryRange || 'Undisclosed Salary'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">⏳</span>
                <span>{posting.period || 'Flexible duration'}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 w-full md:w-auto">
            {currentUser?.role === 'APPLICANT' && !hasApplied && (
              <button
                disabled={posting.status !== 'OPEN'}
                onClick={() => {
                  const motivation = window.prompt('Why do you want to join this internship?') || '';
                  apply.mutate(motivation);
                }}
                className="w-full px-8 py-4 rounded-2xl bg-cyan-500 text-slate-950 font-black text-lg hover:bg-cyan-400 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-cyan-500/20"
              >
                {posting.status !== 'OPEN' ? 'Closed' : 'Apply for this position'}
              </button>
            )}
            {hasApplied && (
              <div className="flex flex-col gap-2">
                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-6 py-4 text-center">
                  <p className="text-xs font-black text-emerald-500 uppercase tracking-widest">Your Status</p>
                  <p className="text-white font-bold text-lg">{myApplication.status}</p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to withdraw your application?')) {
                      deleteApplication.mutate(myApplication.id);
                    }
                  }}
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 underline"
                >
                  Withdraw Application
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-slate-900/30 rounded-3xl border border-white/10 p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="h-8 w-1 bg-cyan-500 rounded-full" />
              Project Description
            </h2>
            <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed whitespace-pre-wrap">
              {posting.description}
            </div>
          </section>

          <section className="bg-slate-900/30 rounded-3xl border border-white/10 p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="h-8 w-1 bg-indigo-500 rounded-full" />
              Required Skill Stack
            </h2>
            <div className="space-y-6">
              {posting.skills?.map((ps: any) => (
                <div key={ps.skillId} className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <span className="font-bold text-white text-lg">{ps.skill.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-slate-500">Required Level</span>
                    <span className="h-8 w-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-black border border-indigo-500/20">
                      {ps.level}
                    </span>
                  </div>
                </div>
              ))}
              {!posting.skills?.length && <p className="text-slate-500 italic">No specific skills listed.</p>}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-slate-900/30 rounded-3xl border border-white/10 p-8">
            <h2 className="text-xl font-bold text-white mb-6">About Company</h2>
            <div className="space-y-4">
              <p className="text-slate-300 text-sm line-clamp-4">{posting.company?.description || 'No description available.'}</p>
              <div className="pt-4 border-t border-white/5">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Industry</p>
                <p className="text-white font-bold">{posting.company?.industry}</p>
              </div>
              <Link 
                href={`/company/${posting.companyId}`}
                className="block w-full text-center py-3 rounded-xl bg-white/5 text-white font-bold text-sm hover:bg-white/10 transition border border-white/10"
              >
                View Company Profile
              </Link>
            </div>
          </section>

          <section className="bg-slate-900/30 rounded-3xl border border-white/10 p-8 text-center">
            <p className="text-slate-400 text-sm mb-2">Available Capacity</p>
            <p className="text-4xl font-black text-white">{posting.capacity}</p>
            <p className="text-xs text-slate-500 font-bold uppercase mt-1">Positions remaining</p>
          </section>
        </div>
      </div>
    </main>
  );
}
