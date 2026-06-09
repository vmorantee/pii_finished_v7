'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Providers } from '@/components/providers';
import { Panel, PortfolioEditor, Input, RoleCard, Stat, Badge, SkillPicker, SkillTagRow, normalizeProjects } from '@/components/ui';
import { type PortfolioProject } from '@/components/ui';
import {
  api,
  ApplicationStatus,
  AuthUser,
  CompanyApprovalStatus,
  PostingStatus,
  SelectedSkill,
  Skill,
} from '@/lib/api';

const statuses: ApplicationStatus[] = ['PENDING', 'INTERVIEW', 'ACCEPTED', 'REJECTED'];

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

export default function Page() {
  return <Dashboard />;
}

function Dashboard() {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [registerRole, setRegisterRole] = useState<'APPLICANT' | 'COMPANY'>('APPLICANT');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const savedUser = window.localStorage.getItem('sdceUser');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const me = useQuery({
    queryKey: ['me', user?.id],
    queryFn: api.me,
    enabled: Boolean(user),
  });

  const currentUser = me.data || user;

  function saveSession(result: { token: string; user: AuthUser }) {
    window.localStorage.setItem('sdceToken', result.token);
    window.localStorage.setItem('sdceUser', JSON.stringify(result.user));
    setUser(result.user);
    window.dispatchEvent(new Event('auth-change'));
    setNotice(`Signed in as ${result.user.role.toLowerCase()}`);
  }

  function logout() {
    window.localStorage.removeItem('sdceToken');
    window.localStorage.removeItem('sdceUser');
    setUser(null);
    queryClient.clear();
    window.dispatchEvent(new Event('auth-change'));
    setNotice('Signed out');
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      const result = mode === 'login'
        ? await api.login({
          email: String(form.get('email')),
          password: String(form.get('password')),
        })
        : await api.register({
          name: String(form.get('name')),
          email: String(form.get('email')),
          password: String(form.get('password')),
          role: registerRole,
          companyName: String(form.get('companyName') || ''),
          industry: String(form.get('industry') || ''),
        });

      saveSession(result);
    } catch (error: any) {
      const message = error.response?.data?.error || error.response?.data?.message || error.message || 'Authentication failed';
      setNotice(message);
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.2),transparent_32rem),#070a12] px-5 py-5">
      <div className="mx-auto max-w-7xl space-y-6">
        

        <section className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/25">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-[0.22em] text-indigo-300">SDCE Project 1</p>
              <h1 className="max-w-4xl text-4xl font-black tracking-[-0.07em] text-white md:text-6xl">
                Internship Management Platform
              </h1>
              <p className="mt-5 max-w-2xl text-slate-300">
                REST API, PostgreSQL Prisma model, JWT RBAC, role dashboards, and skill matching between applicants and internship requirements.
              </p>
            </div>

            <div className="rounded-2xl border border-indigo-300/20 bg-indigo-400/10 p-5">
              <p className="text-sm text-slate-300">{currentUser ? 'Current session' : 'Demo login after seeding'}</p>
              <strong className="mt-1 block text-xl text-white">{currentUser?.name || 'Create an account'}</strong>
              <span className="text-sm text-indigo-200">{currentUser?.role || 'APPLICANT / COMPANY / ADMIN'}</span>
            </div>
          </div>
        </section>

        {notice && (
          <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-cyan-100">
            {notice}
          </div>
        )}

        <section className="grid gap-5 lg:grid-cols-[0.9fr_1.4fr]">
          <div id="account">
            <AuthPanel
            mode={mode}
            registerRole={registerRole}
            user={currentUser}
            onModeChange={setMode}
            onRegisterRoleChange={setRegisterRole}
            onSubmit={handleAuth}
            onLogout={logout}
            />
          </div>

          {!currentUser && (
            <Panel eyebrow="Start" id="start" title="Choose applicant or company">
              <div className="grid gap-3 text-sm text-slate-300 md:grid-cols-2">
                <RoleCard title="Applicant" text="Build profile, sync projects, browse best matches, apply." />
                <RoleCard title="Company" text="Register company details, wait for admin approval, then manage postings." />
              </div>
              <p className="mt-4 text-sm text-slate-400">
                Admin accounts are created by an existing admin only. Seed one with `npm run prisma:seed`.
              </p>
            </Panel>
          )}

          {currentUser?.role === 'APPLICANT' && <ApplicantView setNotice={setNotice} />}
          {currentUser?.role === 'COMPANY' && <CompanyView setNotice={setNotice} />}
          {currentUser?.role === 'ADMIN' && <AdminView setNotice={setNotice} />}
        </section>
      </div>
    </main>
  );
}

function AuthPanel({
  mode,
  registerRole,
  user,
  onModeChange,
  onRegisterRoleChange,
  onSubmit,
  onLogout,
}: {
  mode: 'login' | 'register';
  registerRole: 'APPLICANT' | 'COMPANY';
  user: AuthUser | null;
  onModeChange: (mode: 'login' | 'register') => void;
  onRegisterRoleChange: (role: 'APPLICANT' | 'COMPANY') => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onLogout: () => void;
}) {
  return (
    <Panel eyebrow="Account" title={user ? 'Authenticated' : mode === 'login' ? 'Login' : 'Register'}>
      {user ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white/5 p-4">
            <strong className="block text-white">{user.name}</strong>
            <span className="text-sm text-slate-300">{user.email}</span>
          </div>
          <button className="rounded-full bg-rose-400/20 px-4 py-2 font-bold text-rose-100" onClick={onLogout}>
            Logout
          </button>
        </div>
      ) : (
        <form className="grid gap-3" onSubmit={onSubmit}>
          {mode === 'register' && (
            <>
              <Input name="name" label="Name" />
              <div className="grid grid-cols-2 rounded-2xl bg-white/5 p-1">
                {(['APPLICANT', 'COMPANY'] as const).map((role) => (
                  <button
                    key={role}
                    className={`rounded-xl px-3 py-3 text-sm font-black ${
                      registerRole === role ? 'bg-cyan-200 text-slate-950' : 'text-slate-300'
                    }`}
                    type="button"
                    onClick={() => onRegisterRoleChange(role)}
                  >
                    {role === 'APPLICANT' ? 'Applicant' : 'Company'}
                  </button>
                ))}
              </div>
              {registerRole === 'COMPANY' && (
                <>
                  <Input name="companyName" label="Company name" />
                  <Input name="industry" label="Industry" />
                  <p className="rounded-2xl border border-amber-200/20 bg-amber-200/10 p-3 text-sm text-amber-100">
                    Company accounts are pending after registration. An admin must approve them before postings and applicant dashboards unlock.
                  </p>
                </>
              )}
            </>
          )}

          <Input name="email" label="Email" type="email" defaultValue="" />
          <Input name="password" label="Password" type="password" defaultValue="" />

          <div className="flex flex-wrap gap-2">
            <button className="rounded-full bg-cyan-200 px-4 py-2 font-black text-slate-950" type="submit">
              {mode === 'login' ? 'Login' : 'Create account'}
            </button>
            <button
              className="rounded-full bg-white/10 px-4 py-2 font-bold text-white"
              type="button"
              onClick={() => onModeChange(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Register instead' : 'Login instead'}
            </button>
          </div>

          {!user && mode === 'login' && (
            <div className="mt-6 rounded-2xl border border-white/5 bg-white/5 p-4">
              <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Quick Login (Seed)</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Applicants</p>
                  <div className="flex flex-wrap gap-1">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                      <button 
                        key={i}
                        type="button"
                        onClick={() => {
                          const form = document.querySelector('form');
                          if (form) {
                            (form.querySelector('input[name="email"]') as HTMLInputElement).value = `user${i}@test.pl`;
                            (form.querySelector('input[name="password"]') as HTMLInputElement).value = 'pass123';
                          }
                        }}
                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded border border-white/5"
                      >
                        u{i}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Companies</p>
                  <div className="flex flex-wrap gap-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <button 
                        key={i}
                        type="button"
                        onClick={() => {
                          const form = document.querySelector('form');
                          if (form) {
                            (form.querySelector('input[name="email"]') as HTMLInputElement).value = `company${i}@test.pl`;
                            (form.querySelector('input[name="password"]') as HTMLInputElement).value = 'pass123';
                          }
                        }}
                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded border border-white/5"
                      >
                        c{i}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-slate-500">Password for all: <code className="text-slate-400">pass123</code></p>
            </div>
          )}
        </form>
      )}
    </Panel>
  );
}

function ApplicantView({ setNotice }: { setNotice: (value: string) => void }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'matches' | 'applications' | 'history'>('matches');
  const profile = useQuery({ queryKey: ['applicant-profile'], queryFn: api.applicantProfile });
  const matches = useQuery({ queryKey: ['applicant-matches'], queryFn: api.applicantMatches });
  const applications = useQuery({ queryKey: ['applicant-applications'], queryFn: api.applicantApplications });
  const attendance = useQuery({ queryKey: ['applicant-attendance'], queryFn: api.listMyAttendance });

  const apply = useMutation({
    mutationFn: api.createApplication,
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Application submitted');
    },
  });

  const updateAttendance = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateAttendanceStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Attendance updated');
    },
  });

  return (
    <div className="grid gap-8">
      <div className="flex items-center gap-1 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-fit">
        {[
          { id: 'matches', label: 'Recommended', icon: '✨' },
          { id: 'applications', label: 'My Applications', icon: '📩' },
          { id: 'history', label: 'Internship History', icon: '📜' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition-all ${
              activeTab === tab.id 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'matches' && (
        <Panel eyebrow="Best match" id="matches" title="Browse internships">
          <div className="grid gap-3">
            {matches.data?.map((match) => (
              <article key={match.posting!.id} className="rounded-2xl bg-white/5 p-4 border border-white/5 hover:border-indigo-500/30 transition-all group">
                <div className="flex items-center gap-3 text-sm text-slate-400">
                  <Link 
                    href={`/company/${match.posting!.company?.id}`} 
                    className="inline-flex items-center gap-2.5 rounded-full border border-slate-700/70 bg-slate-900/80 px-3.5 py-2 hover:border-cyan-500/70 hover:bg-cyan-500/5 hover:text-cyan-200 transition group-hover:shadow-lg group-hover:shadow-cyan-500/10"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 text-xs font-black text-cyan-200 border border-cyan-500/20 overflow-hidden">
                      {(match.posting!.company as any)?.photoUrl ? (
                        <img src={(match.posting!.company as any).photoUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        getCompanyInitials(match.posting!.company?.companyName)
                      )}
                    </span>
                    <div>
                      <span className="block font-bold leading-none">{match.posting!.company?.companyName || 'Company'}</span>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-black">{match.posting!.company?.industry}</span>
                    </div>
                  </Link>
                </div>
                <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <Link href={`/postings/${match.posting!.id}`} className="text-lg text-white font-bold hover:text-cyan-400 transition block">{match.posting!.title}</Link>
                    <p className="mt-1 text-sm text-slate-300 line-clamp-2">{match.posting!.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-black uppercase text-slate-500">
                      {match.posting!.location && <span className="bg-white/5 px-2 py-1 rounded-md">{match.posting!.location}</span>}
                      {match.posting!.salaryRange && <span className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-md border border-emerald-500/20">{match.posting!.salaryRange}</span>}
                    </div>
                    <SkillTagRow values={match.posting!.skills} />
                  </div>
                  <div className="flex items-center gap-3">
                    <b className="text-2xl text-cyan-200">{match.score.toFixed(2)}%</b>
                    <Link
                      href={`/postings/${match.posting!.id}`}
                      className="rounded-full bg-cyan-200 px-6 py-2.5 font-black text-slate-950 shadow-lg shadow-cyan-500/20 hover:bg-cyan-300 transition"
                    >
                      Learn More
                    </Link>
                  </div>
                </div>
              </article>
            ))}
            {!matches.data?.length && (
              <div className="text-center py-20 bg-white/[0.02] rounded-3xl border border-dashed border-white/10">
                <p className="text-slate-500">No matches found for your profile yet.</p>
              </div>
            )}
          </div>
        </Panel>
      )}

      {activeTab === 'applications' && (
        <Panel eyebrow="Applications" id="applications" title="Status tracker">
          <div className="grid gap-3">
            {applications.data?.map((application: any) => (
              <ApplicationCard key={application.id} application={application} setNotice={setNotice} />
            ))}
            {!applications.data?.length && (
              <div className="text-center py-20 bg-white/[0.02] rounded-3xl border border-dashed border-white/10">
                <p className="text-slate-500">You haven't applied to any internships yet.</p>
              </div>
            )}
          </div>
        </Panel>
      )}

      {activeTab === 'history' && (
        <Panel eyebrow="Ongoing & Completed" id="attendance" title="Internship history">
          <div className="grid gap-4">
            {(attendance.data as any)?.map((entry: any) => (
              <article key={entry.id} className="rounded-2xl bg-white/5 p-5 border border-white/5 hover:border-cyan-500/20 transition group">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 overflow-hidden rounded-2xl bg-slate-800 shrink-0 border border-white/10 group-hover:border-cyan-500/30 transition">
                      {entry.posting?.company?.photoUrl ? (
                        <img src={entry.posting.company.photoUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-sm font-black text-slate-500 bg-slate-900 uppercase">
                          {entry.posting?.company?.companyName?.slice(0, 1) || '?'}
                        </div>
                      )}
                    </div>
                    <div>
                      <strong className="text-white block text-lg leading-tight">{entry.posting?.title}</strong>
                      <Link href={`/company/${entry.posting?.company?.id}`} className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition underline underline-offset-4">
                        {entry.posting?.company?.companyName}
                      </Link>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge>{entry.status}</Badge>
                    {entry.status === 'COMPLETED' && (
                      <button
                        onClick={() => {
                          const rating = Number(window.prompt('Rate this internship (1-5)?') || '5');
                          const body = window.prompt('Write a short review?') || '';
                          const applicationId = entry.posting.applications?.[0]?.id || entry.applicationId;
                          if (!applicationId) {
                            alert('Could not find associated application for review.');
                            return;
                          }
                          api.createReview({ applicationId, rating, body })
                            .then(() => {
                              setNotice('Review submitted');
                              queryClient.invalidateQueries();
                            })
                            .catch(() => setNotice('Review failed - check if you already reviewed this'));
                        }}
                        className="rounded-full bg-cyan-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-cyan-400 transition shadow-lg shadow-cyan-500/20"
                      >
                        Rate Internship
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
            {!(attendance.data as any)?.length && (
              <div className="text-center py-20 bg-white/[0.02] rounded-3xl border border-dashed border-white/10">
                <p className="text-slate-500">No internship history yet.</p>
              </div>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}

function CompanyView({ setNotice }: { setNotice: (value: string) => void }) {
  const queryClient = useQueryClient();
  const company = useQuery({ queryKey: ['company-profile'], queryFn: api.companyProfile });
  const [postingSkills, setPostingSkills] = useState<SelectedSkill[]>([]);
  const [editingPostingId, setEditingPostingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'pipeline' | 'postings'>('overview');

  const createPosting = useMutation({
    mutationFn: api.createPosting,
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Posting created');
      setActiveTab('postings');
    },
  });
  const updatePosting = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => api.updatePosting(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Posting updated');
      setEditingPostingId(null);
      setPostingSkills([]);
    },
  });
  const updateStatus = useMutation({
    mutationFn: ({ id, status, closePosting }: { id: string; status: ApplicationStatus; closePosting?: boolean }) => 
      api.updateApplicationStatus(id, status, closePosting),
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Applicant status updated');
    },
  });

  const updateAttendance = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateAttendanceStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Internship ended');
    },
  });

  const deletePosting = useMutation({
    mutationFn: api.deletePosting,
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Posting deleted');
    },
  });

  function handlePosting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = {
      title: String(form.get('title')),
      description: String(form.get('description')),
      skills: postingSkills.map(({ skillId, level }) => ({ skillId, level })),
      capacity: Number(form.get('capacity') || 1),
      status: String(form.get('status')) as PostingStatus,
    };

    if (editingPostingId) {
      updatePosting.mutate({ id: editingPostingId, payload: data });
    } else {
      createPosting.mutate(data);
    }

    setPostingSkills([]);
    setEditingPostingId(null);
    event.currentTarget.reset();
  }

  const approvalStatus = company.data?.approvalStatus as CompanyApprovalStatus | undefined;

  if (approvalStatus && approvalStatus !== 'APPROVED') {
    return (
      <Panel eyebrow="Company approval" title="Waiting for admin approval">
        <div className="rounded-2xl border border-amber-200/20 bg-amber-200/10 p-4">
          <strong className="text-amber-100">Status: {approvalStatus}</strong>
          <p className="mt-2 text-sm text-amber-50/80">
            Your company profile is registered, but posting internships and reviewing applicants are locked until an admin approves the account.
          </p>
        </div>
      </Panel>
    );
  }

  const editingPosting = company.data?.postings?.find((p: any) => p.id === editingPostingId);

  return (
    <div className="grid gap-8">
      <div className="flex items-center gap-1 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-fit">
        {[
          { id: 'overview', label: 'Overview', icon: '📊' },
          { id: 'pipeline', label: 'Pipeline', icon: '👥' },
          { id: 'postings', label: 'My Postings', icon: '📝' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition-all ${
              activeTab === tab.id 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/postings" className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 text-center hover:bg-slate-800 transition group border-b-4 border-b-cyan-500/20 hover:border-b-cyan-500/50">
              <span className="block text-3xl group-hover:scale-110 transition">📝</span>
              <strong className="text-white block mt-3">Manage Postings</strong>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1 block group-hover:text-cyan-400 transition">Detailed Editor</span>
            </Link>
            <Link href="/pipeline" className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 text-center hover:bg-slate-800 transition group border-b-4 border-b-indigo-500/20 hover:border-b-indigo-500/50">
              <span className="block text-3xl group-hover:scale-110 transition">👥</span>
              <strong className="text-white block mt-3">Full Pipeline</strong>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1 block group-hover:text-indigo-400 transition">Applicant Tracker</span>
            </Link>
            <Link href="/profile" className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 text-center hover:bg-slate-800 transition group border-b-4 border-b-purple-500/20 hover:border-b-purple-500/50">
              <span className="block text-3xl group-hover:scale-110 transition">🏢</span>
              <strong className="text-white block mt-3">Company Profile</strong>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1 block group-hover:text-purple-400 transition">Edit Info</span>
            </Link>
          </div>

          <Panel eyebrow="New Internship" id="create-posting" title={editingPostingId ? 'Edit Posting' : 'Create an offer'}>
            <form key={editingPostingId || 'new'} className="grid gap-6 md:grid-cols-2" onSubmit={handlePosting}>
              <Input name="title" label="Posting title" defaultValue={editingPosting?.title || ''} minLength={3} />
              <Input name="capacity" label="Capacity" type="number" defaultValue={editingPosting?.capacity?.toString() || '1'} />
              <label className="grid gap-2 text-sm text-slate-300">
                Status
                <select className="rounded-2xl border border-white/10 px-4 py-3.5 text-white bg-slate-950 focus:border-cyan-500 transition outline-none" name="status" defaultValue={editingPosting?.status || 'OPEN'}>
                  <option value="OPEN">Open</option>
                  <option value="CLOSED">Closed</option>
                  <option value="FILLED">Filled</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm text-slate-300 md:col-span-2">
                Description
                <textarea className="min-h-32 rounded-2xl border border-white/10 px-4 py-4 text-white bg-slate-950 focus:border-cyan-500 transition outline-none" name="description" defaultValue={editingPosting?.description || ''} minLength={10} required />
              </label>
              <div className="md:col-span-2">
                <SkillPicker
                  label="Required skill stack"
                  levelLabel="Required level"
                  selected={postingSkills}
                  onChange={setPostingSkills}
                />
              </div>
              <div className="flex gap-3 md:col-span-2">
                <button className="flex-1 rounded-full bg-cyan-500 py-4 font-black text-slate-950 shadow-lg shadow-cyan-500/20 hover:bg-cyan-400 transition" type="submit">
                  {editingPostingId ? 'Save Changes' : 'Publish Internship'}
                </button>
                {editingPostingId && (
                  <button 
                    type="button"
                    onClick={() => {
                      setEditingPostingId(null);
                      setPostingSkills([]);
                    }}
                    className="flex-1 rounded-full bg-white/5 py-4 font-bold text-white hover:bg-white/10 transition border border-white/10"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </Panel>
        </div>
      )}

      {activeTab === 'pipeline' && (
        <Panel eyebrow="Pipeline" id="pipeline" title="Applicants ordered by match score">
          <div className="mb-6 flex justify-end">
            <Link href="/pipeline" className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition flex items-center gap-2">
              Open Full Pipeline <span>→</span>
            </Link>
          </div>
          <div className="grid gap-4">
            {company.data?.postings?.map((posting: any) => (
              <article key={posting.id} className="rounded-2xl bg-white/5 p-6 border border-white/5">
                <div className="flex items-start justify-between gap-4 mb-4 border-b border-white/5 pb-4">
                  <div>
                    <strong className="text-xl text-white">{posting.title}</strong>
                    <span className={`ml-3 rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                      posting.status === 'OPEN' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700 text-slate-400'
                    }`}>
                      {posting.status}
                    </span>
                    <SkillTagRow values={posting.skills} />
                  </div>
                  <button 
                    onClick={() => {
                      setEditingPostingId(posting.id);
                      setPostingSkills(posting.skills.map((s: any) => ({ skillId: s.skillId, level: s.level, name: s.skill.name })));
                      setActiveTab('overview');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-sm font-bold text-cyan-400 hover:text-cyan-300 underline underline-offset-4"
                  >
                    Edit posting
                  </button>
                </div>
                <div className="grid gap-3">
                  {posting.applications.map((application: any) => (
                    <div key={application.id} className="grid gap-3 rounded-2xl bg-slate-950/70 p-4 border border-white/5">
                      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 overflow-hidden rounded-xl bg-slate-800 shrink-0 border border-white/5">
                            {application.applicantProfile?.photoUrl ? (
                              <img src={application.applicantProfile.photoUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-xs font-black text-slate-500 bg-slate-900 uppercase">
                                {application.applicantProfile?.user?.name?.slice(0, 1) || '?'}
                              </div>
                            )}
                          </div>
                          <div>
                            <Link href={`/applicant/${application.applicantProfile.id}`} className="text-white font-bold hover:text-cyan-400 transition">{application.applicantProfile.user.name}</Link>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                              {application.matchScore.toFixed(2)}% match · {application.status}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {application.status !== 'ACCEPTED' && (
                            <button
                              onClick={() => {
                                const close = window.confirm('Choose this applicant and close posting?');
                                updateStatus.mutate({ id: application.id, status: 'ACCEPTED', closePosting: close });
                              }}
                              className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400 transition"
                            >
                              Hire & {posting.status === 'OPEN' ? 'Close' : 'Continue'}
                            </button>
                          )}
                          {application.applicantProfile.attendanceEntries?.some((e: any) => e.postingId === posting.id && e.status === 'IN_PROGRESS') && (
                            <button
                              onClick={() => {
                                const entry = application.applicantProfile.attendanceEntries?.find((e: any) => e.postingId === posting.id && e.status === 'IN_PROGRESS');
                                if (entry) {
                                  updateAttendance.mutate({ id: entry.id, status: 'COMPLETED' });
                                }
                              }}
                              className="rounded-full bg-rose-500 px-4 py-2 text-xs font-black text-white hover:bg-rose-400 transition"
                            >
                              End Internship
                            </button>
                          )}
                          <select
                            className="rounded-full border border-white/10 bg-slate-900 px-4 py-2 text-xs font-bold text-white outline-none focus:border-cyan-500 transition"
                            value={application.status}
                            onChange={(event) => updateStatus.mutate({
                              id: application.id,
                              status: event.target.value as ApplicationStatus,
                            })}
                          >
                            {statuses.map((status) => <option key={status}>{status}</option>)}
                          </select>
                        </div>
                      </div>
                      <ApplicationChat applicationId={application.id} />
                    </div>
                  ))}
                  {!posting.applications?.length && (
                    <p className="text-sm text-slate-500 italic">No applicants for this position yet.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Panel>
      )}

      {activeTab === 'postings' && (
        <Panel eyebrow="My Postings" id="postings" title="Manage your offers">
          <div className="mb-6 flex justify-end">
            <Link href="/postings" className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition flex items-center gap-2">
              Advanced Management <span>→</span>
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {company.data?.postings?.map((p: any) => (
              <article key={p.id} className="bg-white/5 rounded-3xl border border-white/5 p-6 flex flex-col justify-between hover:border-cyan-500/30 transition group">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                      p.status === 'OPEN' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700 text-slate-400'
                    }`}>
                      {p.status}
                    </span>
                    <span className="text-slate-500 text-xs font-bold">{p.capacity} positions</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{p.title}</h3>
                  <p className="text-slate-400 text-sm line-clamp-3 mb-4">{p.description}</p>
                  <SkillTagRow values={p.skills} />
                </div>
                
                <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => {
                        setEditingPostingId(p.id);
                        setPostingSkills(p.skills.map((s: any) => ({ skillId: s.skillId, level: s.level, name: s.skill.name })));
                        setActiveTab('overview');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition underline underline-offset-4"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete this posting?')) {
                          deletePosting.mutate(p.id);
                        }
                      }}
                      className="text-sm font-bold text-rose-400 hover:text-rose-300 transition underline underline-offset-4"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="flex gap-2 text-xs font-bold text-slate-500">
                    {p.applications?.length || 0} Applicants
                  </div>
                </div>
              </article>
            ))}
            {!company.data?.postings?.length && (
              <div className="col-span-full text-center py-20 bg-white/[0.02] rounded-3xl border border-dashed border-white/10">
                <p className="text-slate-500">No internships posted yet.</p>
              </div>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}

function ApplicationCard({ application, setNotice }: { application: any; setNotice: (value: string) => void }) {
  const queryClient = useQueryClient();
  const [motivation, setMotivation] = useState(application.motivation || '');
  const updateApplication = useMutation({
    mutationFn: () => api.updateApplication(application.id, { motivation }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicant-applications'] });
      setNotice('Application updated');
    },
  });
  const deleteApplication = useMutation({
    mutationFn: () => api.deleteApplication(application.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicant-applications'] });
      queryClient.invalidateQueries({ queryKey: ['applicant-matches'] });
      setNotice('Application deleted');
    },
  });

  return (
    <article className="grid gap-4 rounded-2xl bg-white/5 p-4 border border-white/5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="flex flex-col gap-3">
          <Link 
            href={`/company/${application.posting.company?.id}`} 
            className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/80 px-3 py-1.5 hover:border-cyan-500/70 hover:text-cyan-200 transition w-fit overflow-hidden"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500/10 text-[10px] font-black text-cyan-200 overflow-hidden">
              {application.posting.company?.photoUrl ? (
                <img src={application.posting.company.photoUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                getCompanyInitials(application.posting.company?.companyName)
              )}
            </span>
            <span className="text-sm font-bold">{application.posting.company?.companyName}</span>
          </Link>
          <Link href={`/postings/${application.posting.id}`} className="text-white text-lg font-bold hover:text-cyan-400 transition block">{application.posting.title}</Link>
          <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">
            Match {application.matchScore.toFixed(2)}% · {application.status}
          </p>
        </div>
        <Badge>{application.status}</Badge>
      </div>

      <label className="grid gap-2 text-sm text-slate-300">
        Application note
        <textarea
          className="min-h-24 rounded-2xl border border-white/10 px-3 py-3 text-white"
          onChange={(event) => setMotivation(event.target.value)}
          value={motivation}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button
          className="rounded-full bg-cyan-200 px-4 py-2 font-black text-slate-950"
          onClick={() => updateApplication.mutate()}
          type="button"
        >
          Save application
        </button>
        <button
          className="rounded-full bg-rose-400/20 px-4 py-2 font-bold text-rose-100"
          onClick={() => {
            if (window.confirm('Delete this application?')) {
              deleteApplication.mutate();
            }
          }}
          type="button"
        >
          Delete application
        </button>
      </div>

      <ApplicationChat applicationId={application.id} />
    </article>
  );
}

function ApplicationChat({ applicationId }: { applicationId: string }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState('');
  const messages = useQuery({
    queryKey: ['application-messages', applicationId],
    queryFn: () => api.applicationMessages(applicationId),
  });
  const sendMessage = useMutation({
    mutationFn: () => api.sendApplicationMessage(applicationId, body),
    onSuccess: () => {
      setBody('');
      queryClient.invalidateQueries({ queryKey: ['application-messages', applicationId] });
    },
  });

  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <strong className="text-sm text-white">Offer chat</strong>
        <span className="text-xs text-slate-500">{messages.data?.length || 0} messages</span>
      </div>

      <div className="grid max-h-56 gap-2 overflow-y-auto pr-1">
        {messages.data?.map((message: any) => (
          <div key={message.id} className="rounded-xl bg-white/5 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <b className="text-sm text-slate-100">{message.sender.name}</b>
              <span className="text-xs text-slate-500">{new Date(message.createdAt).toLocaleString()}</span>
            </div>
            <p className="mt-1 text-sm text-slate-300">{message.body}</p>
          </div>
        ))}
        {!messages.data?.length && (
          <p className="text-sm text-slate-500">No messages yet. Start the conversation for this offer.</p>
        )}
      </div>

      <form
        className="mt-3 flex flex-col gap-2 md:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage.mutate();
        }}
      >
        <input
          className="min-w-0 flex-1 rounded-2xl border border-white/10 px-3 py-3 text-white"
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write a message about this application"
          value={body}
        />
        <button className="rounded-full bg-indigo-300 px-4 py-2 font-black text-slate-950" type="submit">
          Send
        </button>
      </form>
    </div>
  );
}

function AdminView({ setNotice }: { setNotice: (value: string) => void }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'stats' | 'accounts' | 'postings'>('stats');
  const stats = useQuery({ queryKey: ['admin-stats'], queryFn: api.adminStats });
  const accounts = useQuery({ queryKey: ['admin-accounts'], queryFn: api.adminAccounts });
  const postings = useQuery({ queryKey: ['admin-postings'], queryFn: api.listPostings });

  const recalculate = useMutation({
    mutationFn: api.recalculateMatches,
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Matching recalculated');
    },
  });
  const ingest = useMutation({
    mutationFn: api.ingestProjects,
    onSuccess: () => setNotice('External project ingestion triggered'),
  });
  const makeAdmin = useMutation({
    mutationFn: api.makeAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-accounts'] });
      setNotice('Account promoted to admin');
    },
  });
  const terminate = useMutation({
    mutationFn: api.terminateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-accounts'] });
      setNotice('Account terminated');
    },
  });
  const approveCompany = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CompanyApprovalStatus }) => (
      api.updateCompanyApproval(id, status)
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-accounts'] });
      setNotice('Company approval updated');
    },
  });

  const rawPostings = useMemo(() => (
    Array.isArray(postings.data) ? postings.data.filter((item: any) => item.id) : []
  ), [postings.data]);

  return (
    <div className="grid gap-8">
      <div className="flex items-center gap-1 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-fit">
        {[
          { id: 'stats', label: 'Statistics', icon: '📈' },
          { id: 'accounts', label: 'User Accounts', icon: '👤' },
          { id: 'postings', label: 'All Postings', icon: '📝' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition-all ${
              activeTab === tab.id 
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'stats' && (
        <Panel eyebrow="Admin" id="admin" title="Global placement statistics">
          <div className="grid gap-3 md:grid-cols-4">
            <Stat label="Users" value={stats.data?.users || 0} />
            <Stat label="Postings" value={stats.data?.postings || 0} />
            <Stat label="Applications" value={stats.data?.applications || 0} />
            <Stat label="Placement rate" value={`${stats.data?.placementRate || 0}%`} />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <button 
              className="rounded-full bg-cyan-500 px-6 py-3 font-black text-slate-950 shadow-lg shadow-cyan-500/20 hover:bg-cyan-400 transition" 
              onClick={() => recalculate.mutate()}
            >
              Recalculate Match Scores
            </button>
            <button 
              className="rounded-full bg-white/10 px-6 py-3 font-bold text-white hover:bg-white/20 transition border border-white/10" 
              onClick={() => ingest.mutate()}
            >
              Ingest External Projects
            </button>
          </div>
        </Panel>
      )}

      {activeTab === 'accounts' && (
        <Panel eyebrow="Management" id="accounts" title="User accounts">
          <div className="grid gap-4">
            {accounts.data?.map((account: any) => (
              <article key={account.id} className="rounded-2xl border border-white/5 bg-slate-950/50 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <strong className="text-lg text-white">{account.name}</strong>
                    <span className="text-xs font-bold text-slate-500">{account.email}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge>{account.role}</Badge>
                    <Badge>{account.status}</Badge>
                    {account.companyProfile?.approvalStatus && (
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                        account.companyProfile.approvalStatus === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        Company: {account.companyProfile.approvalStatus}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {account.role !== 'ADMIN' && account.status !== 'TERMINATED' && (
                    <button
                      className="rounded-full bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-300 hover:bg-indigo-500/20 transition border border-indigo-500/20"
                      onClick={() => makeAdmin.mutate(account.id)}
                    >
                      Make Admin
                    </button>
                  )}
                  {account.companyProfile && account.status !== 'TERMINATED' && (
                    <>
                      <button
                        className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400 transition"
                        onClick={() => approveCompany.mutate({ id: account.companyProfile.id, status: 'APPROVED' })}
                      >
                        Approve Company
                      </button>
                    </>
                  )}
                  {account.status !== 'TERMINATED' && (
                    <button
                      className="rounded-full bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition border border-rose-500/20"
                      onClick={() => terminate.mutate(account.id)}
                    >
                      Terminate
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Panel>
      )}

      {activeTab === 'postings' && (
        <Panel eyebrow="Global" id="postings" title="All active internships">
          <div className="grid gap-4">
            {rawPostings.map((p: any) => (
              <article key={p.id} className="rounded-2xl border border-white/5 bg-slate-950/50 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <strong className="text-lg text-white">{p.title}</strong>
                  <p className="text-sm text-slate-500 font-bold">{p.company?.companyName}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <Badge>{p.status}</Badge>
                    <span className="text-xs text-slate-500 font-bold">{p.applications?.length || 0} applications</span>
                  </div>
                </div>
                <Link 
                  href={`/postings/${p.id}`}
                  className="rounded-full bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition border border-white/10 text-center"
                >
                  View Details
                </Link>
              </article>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
