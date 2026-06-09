'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, PostingStatus, SelectedSkill, SkillLevel } from '@/lib/api';
import { useState, useEffect, FormEvent } from 'react';
import { Panel, Input, SkillPicker, SkillTagRow } from '@/components/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function PostingsPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  
  const [editingPostingId, setEditingPostingId] = useState<string | null>(null);
  const [postingSkills, setPostingSkills] = useState<SelectedSkill[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sdceUser');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        if (parsed.role !== 'COMPANY') {
          router.push('/');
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
    enabled: user?.role === 'COMPANY'
  });

  const createPosting = useMutation({
    mutationFn: api.createPosting,
    onSuccess: () => {
      queryClient.invalidateQueries();
      setShowForm(false);
      setPostingSkills([]);
    },
  });

  const updatePosting = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => api.updatePosting(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries();
      setEditingPostingId(null);
      setPostingSkills([]);
    },
  });

  const deletePosting = useMutation({
    mutationFn: api.deletePosting,
    onSuccess: () => {
      queryClient.invalidateQueries();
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
      salaryRange: String(form.get('salaryRange') || ''),
      period: String(form.get('period') || ''),
      location: String(form.get('location') || ''),
    };

    if (editingPostingId) {
      updatePosting.mutate({ id: editingPostingId, payload: data });
    } else {
      createPosting.mutate(data);
    }
    event.currentTarget.reset();
  }

  if (!user || user.role !== 'COMPANY') return null;

  const editingPosting = company?.postings?.find((p: any) => p.id === editingPostingId);

  return (
    <div className="max-w-6xl mx-auto py-10 px-6 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight md:text-5xl">Manage Postings</h1>
          <p className="text-slate-400 mt-2 text-lg">Create, edit and monitor your internship positions.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/" className="rounded-full bg-white/5 px-6 py-3 font-bold text-white hover:bg-white/10 transition border border-white/10 text-center">
            Dashboard
          </Link>
          <button 
            onClick={() => {
              setShowForm(!showForm);
              setEditingPostingId(null);
              setPostingSkills([]);
            }}
            className="rounded-full bg-cyan-500 px-6 py-3 font-black text-slate-950 hover:bg-cyan-400 transition shadow-lg shadow-cyan-500/20"
          >
            {showForm ? 'Cancel' : '+ New Posting'}
          </button>
        </div>
      </div>

      {(showForm || editingPostingId) && (
        <section className="bg-slate-900/50 rounded-3xl border border-white/10 p-8 shadow-2xl backdrop-blur-sm">
          <h2 className="text-2xl font-bold text-white mb-8">{editingPostingId ? 'Edit Internship' : 'Create New Internship'}</h2>
          <form key={editingPostingId || 'new'} className="grid gap-6 md:grid-cols-2" onSubmit={handlePosting}>
            <Input name="title" label="Posting title" defaultValue={editingPosting?.title || ''} minLength={3} required />
            <Input name="capacity" label="Capacity" type="number" defaultValue={editingPosting?.capacity?.toString() || '1'} required />
            <Input name="salaryRange" label="Salary Range (e.g. 3000-5000 PLN)" defaultValue={editingPosting?.salaryRange || ''} />
            <Input name="location" label="Location (e.g. Remote, Warsaw)" defaultValue={editingPosting?.location || ''} />
            <Input name="period" label="Duration (e.g. 3 months)" defaultValue={editingPosting?.period || ''} />
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Status</label>
              <select className="rounded-2xl border border-white/10 bg-slate-950 px-4 py-3.5 text-white focus:border-cyan-500 transition outline-none" name="status" defaultValue={editingPosting?.status || 'OPEN'}>
                <option value="OPEN">Open</option>
                <option value="CLOSED">Closed</option>
                <option value="FILLED">Filled</option>
              </select>
            </div>
            <div className="md:col-span-2 flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Description</label>
              <textarea className="min-h-32 rounded-2xl border border-white/10 bg-slate-950 px-4 py-4 text-white focus:border-cyan-500 transition outline-none resize-none" name="description" defaultValue={editingPosting?.description || ''} minLength={10} required />
            </div>
            <div className="md:col-span-2">
              <SkillPicker
                label="Required skill stack"
                levelLabel="Required level"
                selected={postingSkills}
                onChange={setPostingSkills}
              />
            </div>
            <div className="flex gap-3 md:col-span-2 pt-4">
              <button className="flex-1 rounded-full bg-cyan-500 py-4 font-black text-slate-950 shadow-lg shadow-cyan-500/20 hover:bg-cyan-400 transition" type="submit">
                {editingPostingId ? 'Save Changes' : 'Publish Internship'}
              </button>
              <button 
                type="button"
                onClick={() => {
                  setEditingPostingId(null);
                  setShowForm(false);
                  setPostingSkills([]);
                }}
                className="flex-1 rounded-full bg-white/5 py-4 font-bold text-white hover:bg-white/10 transition border border-white/10"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {company?.postings?.map((p: any) => (
          <article key={p.id} className="bg-slate-900/40 rounded-3xl border border-white/10 p-6 flex flex-col justify-between hover:border-cyan-500/30 transition group">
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
              <button 
                onClick={() => {
                  setEditingPostingId(p.id);
                  setPostingSkills(p.skills.map((s: any) => ({ skillId: s.skillId, level: s.level, name: s.skill.name })));
                  setShowForm(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition underline underline-offset-4"
              >
                Edit
              </button>
              <div className="flex gap-2">
                <Link 
                  href="/pipeline" 
                  className="rounded-full bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition border border-white/10"
                >
                  Applicants ({p.applications?.length || 0})
                </Link>
                <button 
                  onClick={() => {
                    if (window.confirm('Delete this posting? All applications will be lost.')) {
                      deletePosting.mutate(p.id);
                    }
                  }}
                  className="rounded-full bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition border border-rose-500/20"
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}

        {!company?.postings?.length && (
          <div className="col-span-full text-center py-20 bg-slate-900/20 rounded-3xl border border-dashed border-white/10">
            <p className="text-slate-500 text-lg">No internships posted yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
