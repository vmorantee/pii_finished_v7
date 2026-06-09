'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function AdminPage() {
  const queryClient = useQueryClient();
  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: () => api.adminStats?.() || Promise.resolve(null) });
  const { data: accounts } = useQuery({ queryKey: ['admin-accounts'], queryFn: () => api.adminAccounts?.() || Promise.resolve([]) });

  const recalculateMatches = useMutation({
    mutationFn: () => api.recalculateMatches?.() || Promise.resolve(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      alert('Matching algorithm recalculated!');
    },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-white">Admin Dashboard</h1>
        <p className="text-slate-400 mt-2">System statistics and administrative controls</p>
      </div>

      {stats && (
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border border-cyan-500/20 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Total Users</p>
            <p className="text-4xl font-bold text-cyan-400">{stats.totalUsers || 0}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border border-purple-500/20 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Active Postings</p>
            <p className="text-4xl font-bold text-purple-400">{stats.totalPostings || 0}</p>
          </div>
          <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border border-green-500/20 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Active Applications</p>
            <p className="text-4xl font-bold text-green-400">{stats.activeApplications || 0}</p>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 p-8 mb-8">
        <h2 className="text-white text-xl font-semibold mb-4">System Tools</h2>
        <p className="text-slate-400 text-sm mb-6">Run system-wide operations and maintenance tasks</p>
        <button
          onClick={() => recalculateMatches.mutate()}
          disabled={recalculateMatches.isPending}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg transition disabled:opacity-50"
        >
          {recalculateMatches.isPending ? 'Processing...' : 'Recalculate Matching Algorithm'}
        </button>
      </div>

      <div>
        <h2 className="text-white text-xl font-semibold mb-4">Recent Users</h2>
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-700/50 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {accounts?.slice(0, 5).map((user: any) => (
                  <tr key={user.id} className="hover:bg-slate-700/30 transition">
                    <td className="px-6 py-4 text-sm text-white font-medium">{user.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">{user.email}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-300">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
