import { useCallback, useEffect, useMemo, useState } from 'react';
import { Star, Store as StoreIcon, Users } from 'lucide-react';
import api, { errorMessage } from '../api/axiosInstance.js';
import SortableTable from '../components/SortableTable.jsx';
import StarRating from '../components/StarRating.jsx';
import { Alert, EmptyState, PageLoader, StatCard } from '../components/ui.jsx';

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [sort, setSort] = useState({ sortBy: 'updatedAt', order: 'desc' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/owner/dashboard', {
        params: { sortBy: sort.sortBy, order: sort.order },
      });
      setData(res.data);
    } catch (err) {
      setError(errorMessage(err, 'Unable to load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [sort.sortBy, sort.order]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const onSort = (key) =>
    setSort((s) => ({
      sortBy: key,
      order: s.sortBy === key && s.order === 'asc' ? 'desc' : 'asc',
    }));

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'User',
        render: (row) => <span className="font-medium text-ink">{row.name}</span>,
      },
      {
        key: 'email',
        header: 'Email',
        render: (row) => <span className="text-muted">{row.email}</span>,
      },
      {
        key: 'value',
        header: 'Rating',
        render: (row) => (
          <span className="flex items-center gap-2">
            <StarRating currentRating={row.value} readOnly size="sm" />
            <span className="font-semibold tabular-nums text-ink">{row.value}</span>
          </span>
        ),
      },
      {
        key: 'updatedAt',
        header: 'Last updated',
        render: (row) => <span className="text-muted">{formatDate(row.updatedAt)}</span>,
      },
    ],
    []
  );

  if (loading && !data) return <PageLoader label="Loading your dashboard" />;

  const store = data?.store;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          {store ? store.name : 'Store dashboard'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {store ? store.address : 'Your store performance at a glance.'}
        </p>
      </div>

      <Alert kind="error" className="mb-4">
        {error}
      </Alert>

      {!store && !loading && (
        <div className="card">
          <EmptyState
            icon={StoreIcon}
            title="No store assigned yet"
            description="An administrator has not linked a store to your account. Once they do, its ratings will appear here."
          />
        </div>
      )}

      {store && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card p-5">
              <p className="text-sm font-medium text-muted">Average rating</p>
              <div className="mt-3 flex items-end gap-3">
                <p className="text-3xl font-semibold tracking-tight tabular-nums text-ink">
                  {data.averageRating === null ? '--' : data.averageRating.toFixed(1)}
                </p>
                {data.averageRating !== null && (
                  <div className="pb-1.5">
                    <StarRating currentRating={Math.round(data.averageRating)} readOnly size="sm" />
                  </div>
                )}
              </div>
            </div>

            <StatCard label="Total ratings received" value={data.totalRatings} icon={Star} />
            <StatCard
              label="Customers who rated"
              value={new Set(data.ratings.map((r) => r.userId)).size}
              icon={Users}
            />
          </div>

          <div className="mt-6">
            <h2 className="mb-3 text-sm font-semibold text-ink">
              Users who rated {store.name}
            </h2>
            <div className="card overflow-hidden">
              <SortableTable
                columns={columns}
                rows={data.ratings}
                sort={sort}
                onSort={onSort}
                loading={loading}
                getRowKey={(row) => row.ratingId}
                emptyTitle="No ratings yet"
                emptyDescription="Once customers rate your store their feedback will show up here."
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
