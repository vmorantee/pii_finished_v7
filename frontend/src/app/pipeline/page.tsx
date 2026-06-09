'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApplicationStatus } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function PipelinePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('sdceUser');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        if (parsed.role === 'APPLICANT') {
          router.push('/#applications');
        }
      } catch (e) {
        router.push('/');
      }
    } else {
      router.push('/');
    }
  }, [router]);

  const { data: company } = useQuery({
    queryKey: ['company-profile'],
    queryFn: api.companyProfile,
    enabled: user?.role === 'COMPANY',
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status, closePosting }: { id: string; status: ApplicationStatus; closePosting?: boolean }) => 
      api.updateApplicationStatus(id, status, closePosting),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });

  const updateAttendance = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateAttendanceStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });

  if (!user || user.role === 'APPLICANT') return (
    <div className="min-h-screen grid place-items-center bg-slate-950">
      <div className="animate-pulse text-cyan-400 font-black tracking-widest uppercase">Redirecting...</div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-10 px-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight md:text-5xl">Applicant Pipeline</h1>
          <p className="text-slate-400 mt-2 text-lg">Manage your internship candidates and selection process.</p>
        </div>
        <div className="flex gap-3">
           <Link href="/" className="rounded-full bg-white/5 px-6 py-3 font-bold text-white hover:bg-white/10 transition border border-white/10 text-center">
            Dashboard
          </Link>
          <Link href="/postings" className="rounded-full bg-cyan-500/10 px-6 py-3 font-bold text-cyan-200 hover:bg-cyan-500/20 transition border border-cyan-500/20 text-center">
            Manage Postings
          </Link>
        </div>
      </div>

      <div className="grid gap-10">
        {company?.postings?.map((posting: any) => (
          <section key={posting.id} className="bg-slate-900/50 rounded-3xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-sm">
            <div className="p-6 border-b border-white/5 bg-white/[0.02] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">{posting.title}</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    posting.status === 'OPEN' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700 text-slate-400'
                  }`}>
                    {posting.status}
                  </span>
                  <span className="text-slate-500 text-xs font-bold">{posting.applications?.length || 0} applicants</span>
                </div>
              </div>
              <Link 
                href="/postings" 
                className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition underline underline-offset-4"
              >
                Edit posting
              </Link>
            </div>
            
            <div className="p-6">
              <div className="grid gap-6">
                {posting.applications?.length > 0 ? posting.applications.map((app: any) => {
                  const ongoingAttendance = app.applicantProfile?.attendanceEntries?.find(
                    (e: any) => e.postingId === posting.id && e.status === 'IN_PROGRESS'
                  );

                  return (
                    <div key={app.id} className="flex flex-col gap-6 p-6 rounded-2xl bg-slate-950/50 border border-white/5 hover:border-cyan-500/30 transition group">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="h-16 w-16 overflow-hidden rounded-2xl bg-slate-800 shrink-0 border border-white/5 group-hover:border-cyan-500/30 transition">
                            {app.applicantProfile?.photoUrl ? (
                              <img src={app.applicantProfile.photoUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-xl font-black text-slate-500 bg-slate-900 uppercase">
                                {app.applicantProfile?.user?.name?.slice(0, 1) || '?'}
                              </div>
                            )}
                          </div>
                          <div>
                            <Link href={`/applicant/${app.applicantProfile.id}`} className="text-white font-bold text-xl leading-tight hover:text-cyan-400 transition">
                              {app.applicantProfile?.user?.name || 'Unknown Applicant'}
                            </Link>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-cyan-400 font-black text-sm">{app.matchScore.toFixed(2)}% match</span>
                              <span className="h-1 w-1 rounded-full bg-slate-700" />
                              <span className={`text-xs font-bold ${
                                app.status === 'ACCEPTED' ? 'text-emerald-400' : app.status === 'REJECTED' ? 'text-rose-400' : 'text-slate-400'
                              }`}>{app.status}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {app.status !== 'ACCEPTED' && (
                            <button
                              onClick={() => {
                                const close = window.confirm('Hire this applicant and close posting?');
                                updateStatus.mutate({ id: app.id, status: 'ACCEPTED', closePosting: close });
                              }}
                              className="rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-400 transition"
                            >
                              Hire & {posting.status === 'OPEN' ? 'Close' : 'Continue'}
                            </button>
                          )}
                          
                          {ongoingAttendance && (
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to end this internship?')) {
                                  updateAttendance.mutate({ id: ongoingAttendance.id, status: 'COMPLETED' });
                                }
                              }}
                              className="rounded-full bg-rose-500 px-5 py-2.5 text-xs font-black text-white hover:bg-rose-400 transition shadow-lg shadow-rose-500/20"
                            >
                              End Internship
                            </button>
                          )}

                          <select
                            className="rounded-full border border-white/10 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white outline-none focus:border-cyan-500 transition"
                            value={app.status}
                            onChange={(e) => updateStatus.mutate({ id: app.id, status: e.target.value as any })}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="INTERVIEW">INTERVIEW</option>
                            <option value="ACCEPTED">ACCEPTED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>
                        </div>
                      </div>
                      
                      {app.motivation && (
                        <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
                          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Motivation</p>
                          <p className="text-slate-200 text-sm italic">"{app.motivation}"</p>
                        </div>
                      )}

                      <div className="flex items-center gap-4">
                        <Link 
                          href={`/company/${company.id}`}
                          className="text-xs font-bold text-cyan-400 hover:text-cyan-300 transition underline underline-offset-4"
                        >
                          View application chat
                        </Link>
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center py-12">
                    <p className="text-slate-500 italic">No applications received yet for this posting.</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        ))}

        {!company?.postings?.length && (
          <div className="text-center py-24 bg-slate-900/50 rounded-3xl border border-dashed border-white/10 backdrop-blur-sm">
            <div className="h-16 w-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5">
              <span className="text-2xl">📁</span>
            </div>
            <p className="text-slate-400 text-lg">You haven't created any postings yet.</p>
            <Link href="/postings" className="mt-4 inline-block text-cyan-400 font-bold hover:text-cyan-300 transition text-lg underline underline-offset-4">
              Create your first posting
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
