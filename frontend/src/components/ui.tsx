'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, SelectedSkill, Skill } from '@/lib/api';

export type PortfolioProject = { title: string; technologies: string[]; githubUrl?: string; description?: string; source?: string; };

export function Panel({
  eyebrow,
  id,
  title,
  children,
}: {
  eyebrow: string;
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="scroll-mt-24 rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-xl shadow-black/20" id={id}>
      <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-indigo-300">{eyebrow}</p>
      <h2 className="mb-5 text-2xl font-black tracking-tight text-white">{title}</h2>
      {children}
    </section>
  );
}

export function PortfolioEditor({
  onAddFromApplications,
  onChange,
  projects,
}: {
  onAddFromApplications: () => void;
  onChange: (projects: PortfolioProject[]) => void;
  projects: PortfolioProject[];
}) {
  function updateProject(index: number, patch: Partial<PortfolioProject>) {
    onChange(projects.map((project, currentIndex) => (
      currentIndex === index ? { ...project, ...patch } : project
    )));
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <strong className="text-white">Portfolio projects</strong>
          <p className="text-sm text-slate-400">Add GitHub projects or generate entries from your applications.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white"
            onClick={() => onChange([...projects, {
              title: '',
              description: '',
              githubUrl: '',
              source: 'manual',
              technologies: [],
            }])}
            type="button"
          >
            Add project
          </button>
          <button
            className="rounded-full bg-indigo-300 px-4 py-2 text-sm font-black text-slate-950"
            onClick={onAddFromApplications}
            type="button"
          >
            Add from applications
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        {projects.map((project, index) => (
          <article className="grid gap-3 rounded-2xl bg-slate-950/70 p-4" key={`${project.title}-${index}`}>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="grid gap-2 text-sm text-slate-300">
                Project title
                <input
                  className="rounded-2xl border border-white/10 px-3 py-3 text-white"
                  onChange={(event) => updateProject(index, { title: event.target.value })}
                  placeholder="GitHub portfolio project"
                  value={project.title}
                />
              </label>
              <label className="grid gap-2 text-sm text-slate-300">
                GitHub URL
                <input
                  className="rounded-2xl border border-white/10 px-3 py-3 text-white"
                  onChange={(event) => updateProject(index, { githubUrl: event.target.value })}
                  placeholder="https://github.com/user/repo"
                  value={project.githubUrl || ''}
                />
              </label>
            </div>
            <label className="grid gap-2 text-sm text-slate-300">
              Technologies, comma separated
              <input
                className="rounded-2xl border border-white/10 px-3 py-3 text-white"
                onChange={(event) => updateProject(index, { technologies: splitList(event.target.value) })}
                placeholder="React, Next.js, PostgreSQL"
                value={project.technologies.join(', ')}
              />
            </label>
            <label className="grid gap-2 text-sm text-slate-300">
              Description
              <textarea
                className="min-h-20 rounded-2xl border border-white/10 px-3 py-3 text-white"
                onChange={(event) => updateProject(index, { description: event.target.value })}
                placeholder="What did you build?"
                value={project.description || ''}
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                {project.source || 'manual'}
              </span>
              <button
                className="rounded-full bg-rose-400/20 px-4 py-2 text-sm font-bold text-rose-100"
                onClick={() => onChange(projects.filter((_, currentIndex) => currentIndex !== index))}
                type="button"
              >
                Remove project
              </button>
            </div>
          </article>
        ))}
        {!projects.length && (
          <p className="rounded-2xl bg-white/5 p-4 text-sm text-slate-400">
            No projects yet. Add a GitHub project manually or generate project ideas from applications.
          </p>
        )}
      </div>
    </div>
  );
}

export function Input({
  name,
  label,
  type = 'text',
  defaultValue = '',
  required = true,
  minLength,
}: {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <label className="grid gap-2 text-sm text-slate-300">
      {label}
      <input
        className="rounded-2xl border border-white/10 px-3 py-3 text-white"
        defaultValue={defaultValue}
        name={name}
        required={required}
        type={type}
        minLength={minLength}
      />
    </label>
  );
}

export function RoleCard({ title, text }: { title: string; text: string }) {
  return (
    <article className="rounded-2xl bg-white/5 p-4">
      <strong className="text-white">{title}</strong>
      <p className="mt-2">{text}</p>
    </article>
  );
}

export function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="rounded-2xl bg-white/5 p-4">
      <span className="text-sm text-slate-400">{label}</span>
      <strong className="mt-2 block text-3xl text-white">{value}</strong>
    </article>
  );
}

export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="h-fit rounded-full bg-indigo-300/20 px-3 py-1 text-sm font-bold text-indigo-100">
      {children}
    </span>
  );
}

export function SkillPicker({
  label,
  levelLabel,
  selected,
  onChange,
}: {
  label: string;
  levelLabel: string;
  selected: SelectedSkill[];
  onChange: (skills: SelectedSkill[]) => void;
}) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const skills = useQuery({
    queryKey: ['skills', search],
    queryFn: () => api.searchSkills(search),
  });
  const createSkill = useMutation({
    mutationFn: api.createSkill,
    onSuccess: (skill) => {
      addSkill(skill);
      setSearch('');
      queryClient.invalidateQueries({ queryKey: ['skills'] });
    },
  });

  function addSkill(skill: Skill) {
    if (selected.some((item) => item.skillId === skill.id)) return;

    onChange([...selected, {
      skillId: skill.id,
      name: skill.name,
      level: 3,
    }]);
  }

  function createFromSearch() {
    const name = search.trim();
    if (!name) return;

    const exact = skills.data?.find((skill) => skill.name.toLowerCase() === name.toLowerCase());
    if (exact) {
      addSkill(exact);
      setSearch('');
      return;
    }

    createSkill.mutate(name);
  }

  return (
    <div className="grid gap-3">
      <label className="grid gap-2 text-sm text-slate-300">
        {label}
        <input
          className="rounded-2xl border border-white/10 px-3 py-3 text-white"
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              createFromSearch();
            }
          }}
          placeholder="Search or type a new skill, then press Enter"
          value={search}
        />
      </label>

      {search && (
        <div className="rounded-2xl border border-white/10 bg-slate-950/90 p-2">
          <div className="grid gap-1">
            {skills.data?.map((skill) => (
              <button
                className="rounded-xl px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/10"
                key={skill.id}
                type="button"
                onClick={() => {
                  addSkill(skill);
                  setSearch('');
                }}
              >
                {skill.name}{skill.isCustom ? ' · custom' : ''}
              </button>
            ))}
            <button
              className="rounded-xl px-3 py-2 text-left text-sm font-bold text-cyan-200 hover:bg-cyan-200/10"
              type="button"
              onClick={createFromSearch}
            >
              Create "{search.trim()}"
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-2">
        {selected.map((item) => (
          <div
            className="flex flex-col gap-3 rounded-2xl bg-white/5 p-3 md:flex-row md:items-center md:justify-between"
            key={item.skillId}
          >
            <strong className="text-white">{item.name}</strong>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-slate-300">
                {levelLabel}
                <select
                  className="rounded-full border border-white/10 px-3 py-2 text-white"
                  value={item.level}
                  onChange={(event) => onChange(selected.map((skill) => (
                    skill.skillId === item.skillId
                      ? { ...skill, level: Number(event.target.value) }
                      : skill
                  )))}
                >
                  {[1, 2, 3, 4, 5].map((level) => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </label>
              <button
                className="rounded-full bg-rose-400/20 px-3 py-2 text-sm font-bold text-rose-100"
                type="button"
                onClick={() => onChange(selected.filter((skill) => skill.skillId !== item.skillId))}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkillTagRow({ values }: { values: Array<{ level: number; skill: { name: string } }> }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {values.map((value) => (
        <span key={value.skill.name} className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-200">
          {value.skill.name} · L{value.level}
        </span>
      ))}
    </div>
  );
}

export function splitList(value: string) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

export function normalizeProjects(value: unknown): PortfolioProject[] {
  if (!Array.isArray(value)) return [];

  return value.map((project: any) => ({
    title: project.title || 'External project',
    description: project.description || '',
    githubUrl: project.githubUrl || '',
    source: project.source || 'manual',
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
  }));
}