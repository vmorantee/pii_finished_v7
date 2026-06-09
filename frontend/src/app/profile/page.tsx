'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FormEvent, useEffect, useState } from 'react';
import { api, SelectedSkill } from '@/lib/api';
import { Panel, PortfolioEditor, Input, SkillPicker, normalizeProjects, type PortfolioProject } from '@/components/ui';

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const savedUser = window.localStorage.getItem('sdceUser');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const profile = useQuery({ 
    queryKey: ['applicant-profile'], 
    queryFn: api.applicantProfile,
    enabled: user?.role === 'APPLICANT'
  });
  
  const company = useQuery({ 
    queryKey: ['company-profile'], 
    queryFn: api.companyProfile,
    enabled: user?.role === 'COMPANY'
  });

  const applications = useQuery({ 
    queryKey: ['applicant-applications'], 
    queryFn: api.applicantApplications,
    enabled: user?.role === 'APPLICANT'
  });

  const profileData = profile.data;
  const companyData = company.data;
  
  const [profileSkills, setProfileSkills] = useState<SelectedSkill[]>([]);
  const [photoUrl, setPhotoUrl] = useState('');
  const [companyPhotoUrl, setCompanyPhotoUrl] = useState('');
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (user?.role === 'APPLICANT' && profileData) {
      if (profileData.skills) {
        setProfileSkills(profileData.skills.map((item: any) => ({
          skillId: item.skillId,
          name: item.skill.name,
          level: item.level,
        })));
      }
      setPhotoUrl(profileData.photoUrl || '');
      setProjects(normalizeProjects(profileData.externalProjects));
    }
  }, [profileData?.id, profileData?.skills, user?.role]);

  useEffect(() => {
    if (user?.role === 'COMPANY' && companyData) {
      setCompanyPhotoUrl(companyData.photoUrl || '');
    }
  }, [companyData?.id, user?.role]);

  const saveProfile = useMutation({
    mutationFn: api.updateApplicant,
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Profile saved');
      setTimeout(() => setNotice(''), 3000);
    },
  });

  const updateCompany = useMutation({
    mutationFn: api.updateCompany,
    onSuccess: () => {
      queryClient.invalidateQueries();
      setNotice('Company profile updated');
      setTimeout(() => setNotice(''), 3000);
    },
  });

  function handleProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    saveProfile.mutate({
      education: String(form.get('education')),
      photoUrl,
      skills: profileSkills.map(({ skillId, level }) => ({ skillId, level })),
      externalProjects: projects,
    });
  }

  function handleCompanyUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    updateCompany.mutate({
      companyName: String(form.get('companyName')),
      industry: String(form.get('industry')),
      description: String(form.get('description')),
      photoUrl: companyPhotoUrl,
    });
  }

  function addProjectFromApplications() {
    const applicationProjects = (applications.data || []).map((application: any) => ({
      title: application.posting.title + ' case study',
      description: 'Application project based on ' + application.posting.company.companyName + ' internship workflow.',
      githubUrl: '',
      source: 'application',
      technologies: application.posting.skills?.map((item: any) => item.skill.name) || [],
    }));

    const existingTitles = new Set(projects.map((project) => project.title));
    setProjects([
      ...projects,
      ...applicationProjects.filter((project: PortfolioProject) => !existingTitles.has(project.title)),
    ]);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-white text-3xl font-bold">Your Profile</h1>
        <p className="text-slate-400 mt-2">Manage your professional information and showcase your skills</p>
      </div>

      {notice && (
        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-cyan-100">
          {notice}
        </div>
      )}

      {user?.role === 'APPLICANT' && (
        <Panel eyebrow="Applicant" id="profile" title="Profile builder">
          <form className="grid gap-5" onSubmit={handleProfile}>
            <div className="flex flex-col gap-4 rounded-2xl bg-white/5 p-4 md:flex-row md:items-center">
              <div className="h-24 w-24 overflow-hidden rounded-3xl bg-slate-900 shrink-0">
                {photoUrl ? (
                  <img alt="Profile preview" className="h-full w-full object-cover" src={photoUrl} />
                ) : (
                  <div className="grid h-full w-full place-items-center text-3xl font-black text-slate-500">
                    {user?.name?.slice(0, 1) || '?'}
                  </div>
                )}
              </div>
              <label className="grid gap-2 text-sm text-slate-300 w-full max-w-xs">
                Profile photo
                <input
                  accept="image/*"
                  className="rounded-2xl border border-white/10 px-3 py-3 text-white w-full"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;

                    const reader = new FileReader();
                    reader.onload = () => setPhotoUrl(String(reader.result));
                    reader.readAsDataURL(file);
                  }}
                  type="file"
                />
              </label>
            </div>

            <div className="max-w-2xl">
              <Input name="education" label="Education" defaultValue={profileData?.education || ''} />
            </div>
            
            <div className="max-w-2xl">
              <SkillPicker
                label="My skill stack"
                levelLabel="My level"
                selected={profileSkills}
                onChange={setProfileSkills}
              />
            </div>

            <PortfolioEditor
              onAddFromApplications={addProjectFromApplications}
              onChange={setProjects}
              projects={projects}
            />

            <button 
              className="w-fit rounded-full bg-cyan-200 px-6 py-2.5 font-black text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50" 
              type="submit"
              disabled={saveProfile.isPending}
            >
              {saveProfile.isPending ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </Panel>
      )}

      {user?.role === 'APPLICANT' && profileData?.attendanceEntries?.length > 0 && (
        <Panel eyebrow="History" id="history" title="Internship History">
          <div className="grid gap-4 md:grid-cols-2">
            {profileData.attendanceEntries.map((entry: any) => (
              <article key={entry.id} className="rounded-2xl border border-white/5 bg-slate-950 p-5">
                <div className="flex items-center justify-between mb-3">
                  <Badge>{entry.status}</Badge>
                  <span className="text-slate-500 text-[10px] font-bold uppercase">{new Date(entry.startDate).toLocaleDateString()}</span>
                </div>
                <h3 className="text-white font-bold text-lg">{entry.role}</h3>
                <Link href={`/company/${entry.posting.company.id}`} className="text-cyan-400 text-sm font-bold hover:underline">
                  {entry.posting.company.companyName}
                </Link>
                {entry.status === 'COMPLETED' && (
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Portfolio Status</p>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">Verified & Added</span>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </Panel>
      )}

      {user?.role === 'COMPANY' && (
        <Panel eyebrow="Company Profile" id="profile" title="Manage your organization">
          <form className="grid gap-5" onSubmit={handleCompanyUpdate}>
            <div className="flex flex-col gap-4 rounded-2xl bg-white/5 p-4 md:flex-row md:items-center">
              <div className="h-24 w-24 overflow-hidden rounded-3xl bg-slate-900 shrink-0">
                {companyPhotoUrl ? (
                  <img alt="Company preview" className="h-full w-full object-cover" src={companyPhotoUrl} />
                ) : (
                  <div className="grid h-full w-full place-items-center text-3xl font-black text-slate-500">
                    {companyData?.companyName?.slice(0, 1) || '?'}
                  </div>
                )}
              </div>
              <label className="grid gap-2 text-sm text-slate-300 w-full max-w-xs">
                Company logo/photo
                <input
                  accept="image/*"
                  className="rounded-2xl border border-white/10 px-3 py-3 text-white w-full"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;

                    const reader = new FileReader();
                    reader.onload = () => setCompanyPhotoUrl(String(reader.result));
                    reader.readAsDataURL(file);
                  }}
                  type="file"
                />
              </label>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Input defaultValue={companyData?.companyName || ''} label="Company Name" name="companyName" />
              <Input defaultValue={companyData?.industry || ''} label="Industry" name="industry" />
            </div>
            <label className="grid gap-2 text-sm text-slate-300">
              Company Description
              <textarea
                className="min-h-24 rounded-2xl border border-white/10 px-3 py-3 text-white"
                defaultValue={companyData?.description || ''}
                name="description"
              />
            </label>
            <button 
              className="w-fit rounded-full bg-cyan-200 px-6 py-2.5 font-black text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50" 
              type="submit"
              disabled={updateCompany.isPending}
            >
              {updateCompany.isPending ? 'Saving...' : 'Save company info'}
            </button>
          </form>
        </Panel>
      )}

      {user?.role === 'COMPANY' && companyData?.postings?.flatMap((p: any) => p.attendanceEntries || []).length > 0 && (
        <Panel eyebrow="History" id="history" title="Past Interns">
          <div className="grid gap-4 md:grid-cols-2">
            {companyData.postings.flatMap((p: any) => p.attendanceEntries || [])
              .filter((e: any) => e.status === 'COMPLETED')
              .map((entry: any) => (
                <article key={entry.id} className="rounded-2xl border border-white/5 bg-slate-950 p-5 hover:border-cyan-500/30 transition group">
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
              ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
