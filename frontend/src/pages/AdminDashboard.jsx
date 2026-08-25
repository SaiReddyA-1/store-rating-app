import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Store, Users } from 'lucide-react';
import api, { errorMessage } from '../api/axiosInstance.js';
import { Alert, StatCard } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    api
      .get('/admin/dashboard-stats')
      .then(({ data }) => {
        if (!cancelled) setStats(data);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, 'Unable to load dashboard statistics.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = user?.name?.split(' ')[0] ?? 'there';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Platform totals across users, stores and submitted ratings.
        </p>
      </div>

      <Alert kind="error" className="mb-6">
        {error}
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total users" value={stats.totalUsers} icon={Users} loading={loading} />
        <StatCard label="Total stores" value={stats.totalStores} icon={Store} loading={loading} />
        <StatCard
          label="Total ratings submitted"
          value={stats.totalRatings}
          icon={Star}
          loading={loading}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/admin/users" className="card group p-5 transition-colors hover:bg-surface-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">Manage users</p>
              <p className="mt-1 text-sm text-muted">
                Add administrators, normal users and store owners. Filter and sort the directory.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>

        <Link to="/admin/stores" className="card group p-5 transition-colors hover:bg-surface-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">Manage stores</p>
              <p className="mt-1 text-sm text-muted">
                Register new stores, assign owners and review overall ratings.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>
      </div>
    </div>
  );
}
