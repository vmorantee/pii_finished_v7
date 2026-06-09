'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useState } from 'react';

export default function ApplicationsPage() {
  const queryClient = useQueryClient();
  const { data: apps } = useQuery({ queryKey: ['applications'], queryFn: () => api.applicantApplications?.() || Promise.resolve([]) });
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);

  const submitReview = useMutation({
    mutationFn: () => api.createReview?.({ applicationId: selectedApp.id, rating, body: reviewText }) || Promise.resolve(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setSelectedApp(null);
      setReviewText('');
      alert('Review submitted!');
    },
  });

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-500/20 text-yellow-400',
    INTERVIEW: 'bg-blue-500/20 text-blue-400',
    ACCEPTED: 'bg-green-500/20 text-green-400',
    REJECTED: 'bg-red-500/20 text-red-400',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-white">My Applications</h1>
        <p className="text-slate-400 mt-2">Track your application status and submit reviews</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {apps?.map((app: any) => (
          <div key={app.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 p-6 hover:border-cyan-500/50 transition">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-white font-semibold text-lg">{app.posting?.title}</h3>
                <p className="text-slate-400 text-sm">{app.posting?.description?.substring(0, 60)}...</p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${statusColors[app.status] || statusColors.PENDING}`}>
                {app.status}
              </span>
              {app.status === 'ACCEPTED' && !app.reviews?.length && (
                <button
                  onClick={() => setSelectedApp(app)}
                  className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition"
                >
                  Leave Review
                </button>
              )}
              {app.reviews?.length > 0 && (
                <span className="text-xs text-green-400 font-medium">✓ Reviewed</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedApp && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700 p-8 max-w-lg w-full">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-white text-xl font-semibold">Internship Review</h2>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <p className="text-slate-300">How would you rate your experience at <strong>{selectedApp.posting?.title}</strong>?</p>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      onClick={() => setRating(r)}
                      className={`w-12 h-12 rounded-lg font-bold transition ${
                        r <= rating
                          ? 'bg-cyan-500 text-white'
                          : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {r}★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Your Review</label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience, what you learned, and your recommendations..."
                  className="w-full px-4 py-3 rounded-lg bg-slate-700/30 text-white border border-slate-600 focus:border-cyan-500 h-32 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => submitReview.mutate()}
                disabled={submitReview.isPending}
                className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-lg transition disabled:opacity-50"
              >
                {submitReview.isPending ? 'Submitting...' : 'Submit Review'}
              </button>
              <button
                onClick={() => setSelectedApp(null)}
                className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {!apps || apps.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/30 rounded-lg border border-slate-700/50">
          <p className="text-slate-400">No applications yet</p>
        </div>
      ) : null}
    </div>
  );
}
