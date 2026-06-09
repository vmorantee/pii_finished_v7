"use client";

import { useMemo, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, AuthUser, ApplicationStatus } from '@/lib/api';
import { useParams } from 'next/navigation';
import Link from 'next/link';

function getCompanyInitials(name?: string) {
  if (!name) return 'CO';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
    .slice(0, 2);
}

export default function CompanyDetailPage() {
  const params = useParams();
  const companyId = params?.id as string;
  const queryClient = useQueryClient();
  const [selectedApplicationId, setSelectedApplicationId] = useState<string>('');
  const [text, setText] = useState('');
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

  const isOwner = useMemo(() => currentUser?.role === 'COMPANY' && currentUser.companyProfileId === companyId, [currentUser, companyId]);
  const { data: profile } = useQuery({
    queryKey: ['company', companyId],
    queryFn: () => isOwner ? api.companyProfile() : api.getPublicCompany?.(companyId) || Promise.resolve(null),
    enabled: !!companyId,
  });

  const { data: contacts } = useQuery({
    queryKey: ['company', companyId, 'contacts'],
    queryFn: () => api.listCompanyContacts?.(companyId) || Promise.resolve([]),
    enabled: !!companyId,
  });

  const { data: messages } = useQuery({
    queryKey: ['company', companyId, 'messages', selectedApplicationId || 'all'],
    queryFn: () => api.listCompanyMessages?.(companyId, selectedApplicationId || undefined) || Promise.resolve([]),
    enabled: !!companyId,
  });

  const updateApplicationStatus = useMutation({
    mutationFn: ({ applicationId, status }: { applicationId: string; status: ApplicationStatus }) => (
      api.updateApplicationStatus(applicationId, status)
    ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['company', companyId] }),
  });

  const postMessage = useMutation({
    mutationFn: (body: string) => api.postCompanyMessage?.(companyId, { body, applicationId: selectedApplicationId || undefined }) || Promise.resolve(null),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['company', companyId, 'messages', selectedApplicationId || 'all'] }),
  });

  const createApplication = useMutation({
    mutationFn: (postingId: string) => {
      const motivation = window.prompt('Short motivation for this application?') || '';
      return api.createApplication({ postingId, motivation });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company', companyId] });
      alert('Application submitted!');
    },
  });

  const applications = useMemo(() => (
    profile?.postings?.flatMap((posting: any) => (
      posting.applications?.map((application: any) => ({
        ...application,
        postingTitle: posting.title,
      })) || []
    )) || []
  ), [profile]);

  const applicationOptions = useMemo(() => (
    applications.map((application: any) => ({
      id: application.id,
      label: `${application.postingTitle} · ${application.applicantProfile?.user?.name || 'Applicant'} · ${application.status}`,
    }))
  ), [applications]);

  function send() {
    if (!text.trim()) return;
    postMessage.mutate(text.trim());
    setText('');
  }

  return (
    <main className="max-w-4xl mx-auto mt-6 space-y-6 px-4">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm font-bold text-slate-400 hover:text-white transition flex items-center gap-2">
          <span>←</span> Back to Dashboard
        </Link>
      </div>
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="h-24 w-24 overflow-hidden rounded-3xl bg-slate-800 shrink-0 border border-white/10 shadow-xl shadow-cyan-500/5">
          {profile?.photoUrl ? (
            <img alt={profile.companyName} className="h-full w-full object-cover" src={profile.photoUrl} />
          ) : (
            <div className="grid h-full w-full place-items-center text-3xl font-black text-slate-500 bg-gradient-to-br from-slate-800 to-slate-900 uppercase">
              {profile?.companyName?.slice(0, 1) || '?'}
            </div>
          )}
        </div>
        <div className="space-y-1.5">
          <h1 className="text-4xl font-black tracking-tight text-white">{profile?.companyName || 'Company'}</h1>
          <p className="text-slate-300 max-w-2xl">{profile?.description || 'No description provided yet.'}</p>
        </div>
      </div>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-white/10 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold text-white">Open Projects</h2>
          <div className="mt-4 space-y-4">
            {profile?.postings?.filter((p: any) => p.status === 'OPEN').map((p: any) => (
              <article key={p.id} className="rounded-2xl border border-white/5 bg-slate-950 p-5 flex flex-col justify-between hover:border-cyan-500/30 transition group">
                <div>
                  <h3 className="font-bold text-white text-lg group-hover:text-cyan-400 transition">{p.title}</h3>
                  <p className="mt-2 text-slate-300 text-sm line-clamp-2">{p.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-black uppercase text-slate-500">
                    {p.location && <span className="bg-white/5 px-2 py-1 rounded-md">{p.location}</span>}
                    {p.period && <span className="bg-white/5 px-2 py-1 rounded-md">{p.period}</span>}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Link 
                    href={`/postings/${p.id}`}
                    className="flex-1 text-center rounded-xl bg-white/5 py-2.5 text-xs font-black text-white hover:bg-white/10 transition border border-white/10"
                  >
                    View Details
                  </Link>
                  {currentUser?.role === 'APPLICANT' && (
                    <button
                      disabled={p.applications?.some((app: any) => app.applicantProfileId === currentUser.applicantProfileId)}
                      onClick={() => createApplication.mutate(p.id)}
                      className="flex-1 rounded-xl bg-cyan-500 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-400 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/10"
                    >
                      {p.applications?.some((app: any) => app.applicantProfileId === currentUser.applicantProfileId) ? 'Applied' : 'Apply Now'}
                    </button>
                  )}
                </div>
              </article>
            ))}
            {profile?.postings?.filter((p: any) => p.status === 'OPEN').length === 0 && (
              <p className="text-slate-400">No open projects at the moment.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold text-white">Contacts</h2>
          <ul className="mt-4 space-y-3">
            {contacts?.map((c: any) => (
              <li key={c.id} className="rounded-2xl border border-white/5 bg-slate-950 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <strong className="block text-white">{c.name}</strong>
                    <span className="block text-slate-400 text-sm">{c.title || 'Company contact'}</span>
                  </div>
                </div>
                <div className="mt-3 text-slate-300 text-sm space-y-1">
                  {c.email ? (
                    <a href={`mailto:${c.email}`} className="block text-cyan-300 hover:text-cyan-200">{c.email}</a>
                  ) : (
                    <span>No email available</span>
                  )}
                  {c.phone ? (
                    <a href={`tel:${c.phone}`} className="block text-cyan-300 hover:text-cyan-200">{c.phone}</a>
                  ) : (
                    <span>No phone available</span>
                  )}
                </div>
              </li>
            ))}
            {!contacts?.length && (
              <li className="rounded-2xl border border-white/5 bg-slate-950 p-4 text-slate-400">No contact information available.</li>
            )}
          </ul>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-slate-900 p-5">
        <h2 className="text-xl font-semibold text-white">Internship History</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile?.postings?.flatMap((p: any) => p.attendanceEntries || []).filter((e: any) => e.status === 'COMPLETED').length > 0 ? (
            profile.postings.flatMap((p: any) => p.attendanceEntries || [])
              .filter((e: any) => e.status === 'COMPLETED')
              .map((entry: any) => (
                <article key={entry.id} className="rounded-2xl border border-white/5 bg-slate-950 p-4 hover:border-cyan-500/30 transition group">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 overflow-hidden rounded-xl bg-slate-800 shrink-0 border border-white/5">
                      {entry.applicantProfile?.photoUrl ? (
                        <img src={entry.applicantProfile.photoUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-xs font-black text-slate-500 bg-slate-900 uppercase">
                          {entry.applicantProfile?.user?.name?.slice(0, 1) || '?'}
                        </div>
                      )}
                    </div>
                    <div>
                      <Link href={`/applicant/${entry.applicantProfile.id}`} className="font-bold text-white group-hover:text-cyan-400 transition">
                        {entry.applicantProfile.user.name}
                      </Link>
                      <p className="text-slate-400 text-xs">{entry.role}</p>
                    </div>
                  </div>
                </article>
              ))
          ) : (
            <p className="text-slate-400 italic text-sm">No completed internships yet.</p>
          )}
        </div>
      </section>

      {currentUser?.role === 'COMPANY' && currentUser.companyProfileId === profile?.id && (
        <section className="rounded-xl border border-white/10 bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-white">Applicants</h2>
            <span className="text-slate-400 text-sm">{applications.length} application{applications.length === 1 ? '' : 's'}</span>
          </div>
          <div className="mt-4 space-y-4">
            {applications.length > 0 ? applications.map((application: any) => (
              <article key={application.id} className="rounded-2xl border border-white/5 bg-slate-950 p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 overflow-hidden rounded-2xl bg-slate-800 shrink-0 border border-white/5">
                      {application.applicantProfile?.photoUrl ? (
                        <img alt="" className="h-full w-full object-cover" src={application.applicantProfile.photoUrl} />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-sm font-black text-slate-500 bg-slate-900 uppercase">
                          {application.applicantProfile?.user?.name?.slice(0, 1) || '?'}
                        </div>
                      )}
                    </div>
                    <div>
                      <Link href={`/applicant/${application.applicantProfile.id}`} className="text-white font-semibold leading-tight hover:text-cyan-400 transition">{application.applicantProfile?.user?.name || 'Applicant'}</Link>
                      <p className="text-slate-400 text-sm">{application.postingTitle}</p>
                      <p className="mt-2 text-slate-300 text-sm">{application.motivation || 'No motivation submitted.'}</p>
                      <div className="mt-2 text-slate-400 text-xs font-bold uppercase tracking-wider">Match score: {application.matchScore ? application.matchScore.toFixed(2) : '—'}%</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      application.status === 'ACCEPTED' ? 'bg-emerald-500/15 text-emerald-300' : application.status === 'REJECTED' ? 'bg-rose-500/15 text-rose-300' : 'bg-slate-700 text-slate-200'
                    }`}>
                      {application.status}
                    </span>
                    
                    <button
                      type="button"
                      onClick={() => setSelectedApplicationId(application.id)}
                      className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200"
                    >
                      View chat
                    </button>
                    {application.status !== 'ACCEPTED' && (
                      <button
                        type="button"
                        onClick={() => updateApplicationStatus.mutate({ applicationId: application.id, status: 'ACCEPTED' })}
                        className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950"
                      >
                        Accept
                      </button>
                    )}
                    {application.status !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() => updateApplicationStatus.mutate({ applicationId: application.id, status: 'REJECTED' })}
                        className="rounded-full bg-rose-500 px-3 py-1 text-xs font-semibold text-white"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )) : (
              <p className="text-slate-400">No applicants have applied yet.</p>
            )}
          </div>
        </section>
      )}

      {currentUser?.role === 'COMPANY' && currentUser.companyProfileId === profile?.id && (
        <section className="rounded-xl border border-white/10 bg-slate-900 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Chat</h2>
              <p className="text-slate-400 text-sm">Message the company or follow a specific application thread.</p>
            </div>
            <div className="w-full sm:w-auto">
              <label htmlFor="application-filter" className="sr-only">Filter chat by application</label>
              <select
                id="application-filter"
                value={selectedApplicationId}
                onChange={(event) => setSelectedApplicationId(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              >
                <option value="">All company chat</option>
                {applicationOptions.map((option: { id: string; label: string }) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {messages?.length ? messages.map((m: any) => (
              <div key={m.id} className="rounded-2xl border border-white/5 bg-slate-950 p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{m.sender?.name || 'Unknown'}</span>
                  <span>{new Date(m.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-3 text-slate-200">{m.body}</p>
              </div>
            )) : (
              <p className="text-slate-400">No messages yet for this thread.</p>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message…"
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              type="button"
              onClick={send}
              className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950"
            >
              Send
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
