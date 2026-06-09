"use client";

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { SkillTagRow } from '@/components/ui';

export default function ApplicantDetailPage() {
  const params = useParams();
  const applicantId = params?.id as string;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['applicant', applicantId],
    queryFn: () => api.getPublicApplicant(applicantId),
    enabled: !!applicantId,
  });

  if (isLoading) return <div className="p-10 text-white animate-pulse">Loading profile...</div>;
  if (!profile) return <div className="p-10 text-white">Profile not found.</div>;

  return (
    <main className="max-w-4xl mx-auto mt-6 space-y-6 px-4 pb-20">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm font-bold text-slate-400 hover:text-white transition flex items-center gap-2">
          <span>←</span> Back
        </Link>
      </div>

      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="h-24 w-24 overflow-hidden rounded-3xl bg-slate-800 shrink-0 border border-white/10 shadow-xl shadow-cyan-500/5">
          {profile.photoUrl ? (
            <img alt={profile.user.name} className="h-full w-full object-cover" src={profile.photoUrl} />
          ) : (
            <div className="grid h-full w-full place-items-center text-3xl font-black text-slate-500 bg-gradient-to-br from-slate-800 to-slate-900 uppercase">
              {profile.user.name.slice(0, 1)}
            </div>
          )}
        </div>
        <div className="space-y-1.5">
          <h1 className="text-4xl font-black tracking-tight text-white">{profile.user.name}</h1>
          <p className="text-slate-300 font-medium">{profile.education || 'Student'}</p>
        </div>
      </div>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-white/10 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold text-white">Skills</h2>
          <div className="mt-4">
            <SkillTagRow values={profile.skills} />
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold text-white">Internship History</h2>
          <div className="mt-4 space-y-4">
            {profile.attendanceEntries?.length > 0 ? profile.attendanceEntries.map((entry: any) => (
              <div key={entry.id} className="rounded-2xl border border-white/5 bg-slate-950 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <Link href={`/company/${entry.posting.company.id}`} className="font-bold text-cyan-400 hover:underline">
                      {entry.posting.company.companyName}
                    </Link>
                    <p className="text-white text-sm mt-1">{entry.role}</p>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    entry.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {entry.status}
                  </span>
                </div>
                <p className="text-slate-500 text-xs mt-2">
                  {new Date(entry.startDate).toLocaleDateString()} — {entry.endDate ? new Date(entry.endDate).toLocaleDateString() : 'Present'}
                </p>
              </div>
            )) : (
              <p className="text-slate-500 italic text-sm">No internship history yet.</p>
            )}
          </div>
        </div>
      </section>

      {profile.portfolioItems?.length > 0 && (
        <section className="rounded-xl border border-white/10 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold text-white mb-4">Portfolio</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {profile.portfolioItems.map((item: any) => (
              <article key={item.id} className="rounded-2xl border border-white/5 bg-slate-950 p-4">
                <h3 className="font-bold text-white">{item.title}</h3>
                <p className="text-slate-400 text-sm mt-1 line-clamp-2">{item.description}</p>
                {item.sourceUrl && (
                  <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="text-cyan-400 text-xs font-bold mt-3 inline-block hover:underline">
                    View Project ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
