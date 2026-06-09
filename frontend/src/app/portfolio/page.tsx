'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function PortfolioPage() {
  const queryClient = useQueryClient();
  const { data: items } = useQuery({ queryKey: ['portfolio-items'], queryFn: () => api.listMyPortfolio?.() || Promise.resolve([]) });

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [showForm, setShowForm] = useState(false);

  const createItem = useMutation({
    mutationFn: () => api.createPortfolioItem?.({ title, description: desc, sourceUrl }) || Promise.resolve(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-items'] });
      setTitle(''); setDesc(''); setSourceUrl('');
      setShowForm(false);
      alert('Portfolio item created!');
    },
  });

  const publishItem = useMutation({
    mutationFn: (itemId: string) => api.publishPortfolioItem?.(itemId) || Promise.resolve(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-items'] });
      alert('Published successfully!');
    },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-white">Portfolio</h1>
        <p className="text-slate-400 mt-2">Showcase your best work with source attribution</p>
      </div>

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="mb-8 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-lg transition"
        >
          + Add Portfolio Item
        </button>
      ) : (
        <div className="mb-8 bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-white">New Portfolio Item</h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>
          <div className="space-y-4 max-w-2xl">
            <input
              type="text"
              placeholder="Project Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-700/30 text-white border border-slate-600 focus:border-cyan-500"
            />
            <textarea
              placeholder="Describe your project and what you learned..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-slate-700/30 text-white border border-slate-600 focus:border-cyan-500 h-28 resize-none"
            />
            <input
              type="url"
              placeholder="Project URL (GitHub, website, etc.)"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-700/30 text-white border border-slate-600 focus:border-cyan-500"
            />
            <div className="flex gap-3">
              <button
                onClick={() => createItem.mutate()}
                disabled={createItem.isPending}
                className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-lg transition disabled:opacity-50"
              >
                {createItem.isPending ? 'Creating...' : 'Create Item'}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {items?.map((item: any) => (
          <div key={item.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 overflow-hidden hover:border-cyan-500/50 transition">
            <div className="p-6">
              <h3 className="text-white font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-slate-400 text-sm mb-4 line-clamp-2">{item.description}</p>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-cyan-400 hover:text-cyan-300 text-sm font-medium mb-4"
              >
                View Source →
              </a>
              <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                  item.published
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {item.published ? '✓ Published' : 'Draft'}
                </span>
                {!item.published && (
                  <button
                    onClick={() => publishItem.mutate(item.id)}
                    disabled={publishItem.isPending}
                    className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition disabled:opacity-50"
                  >
                    Publish
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {!items || items.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/30 rounded-lg border border-slate-700/50">
          <p className="text-slate-400 mb-4">No portfolio items yet</p>
          <button
            onClick={() => setShowForm(true)}
            className="text-cyan-400 hover:text-cyan-300 font-medium"
          >
            Create your first portfolio item
          </button>
        </div>
      ) : null}
    </div>
  );
}
