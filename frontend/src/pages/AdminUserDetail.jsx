import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api, { errorMessage } from '../api/axiosInstance.js';
import StarRating from '../components/StarRating.jsx';
import { Alert, PageLoader, RoleBadge } from '../components/ui.jsx';

function Field({ label, children }) {
  return (
    <div className="border-b border-line py-3 last:border-b-0 sm:grid sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink sm:col-span-2 sm:mt-0">{children}</dd>
    </div>
  );
}

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    api
      .get(`/admin/users/${id}`)
      .then(({ data }) => {
        if (!cancelled) setUser(data);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, 'Unable to load this user.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link to="/admin/users" className="btn-ghost btn-sm mb-4 -ml-3">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to users
      </Link>

      <Alert kind="error" className="mb-4">
        {error}
      </Alert>

      {loading && <PageLoader label="Loading user" />}

      {!loading && user && (
        <>
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-ink">{user.name}</h1>
            <p className="mt-1 text-sm text-muted">{user.email}</p>
          </div>

          <div className="card p-5">
            <dl>
              <Field label="Name">{user.name}</Field>
              <Field label="Email">{user.email}</Field>
              <Field label="Address">{user.address}</Field>
              <Field label="Role">
                <RoleBadge role={user.role} />
              </Field>
              {/* The brief calls for the rating to appear when the user is a store owner. */}
              {user.role === 'STORE_OWNER' && (
                <Field label="Rating">
                  {user.rating === null ? (
                    <span className="text-muted">No ratings yet</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <StarRating currentRating={Math.round(user.rating)} readOnly size="sm" />
                      <span className="font-semibold tabular-nums">
                        {user.rating.toFixed(1)}
                      </span>
                      <span className="text-muted">
                        from {user.store?.totalRatings ?? 0} rating
                        {user.store?.totalRatings === 1 ? '' : 's'}
                      </span>
                    </span>
                  )}
                </Field>
              )}
            </dl>
          </div>

          {user.role === 'STORE_OWNER' && (
            <div className="card mt-4 p-5">
              <h2 className="mb-3 text-sm font-semibold text-ink">Store managed</h2>
              {user.store ? (
                <dl>
                  <Field label="Store name">{user.store.name}</Field>
                  <Field label="Store email">{user.store.email}</Field>
                  <Field label="Store address">{user.store.address}</Field>
                </dl>
              ) : (
                <p className="text-sm text-muted">
                  This store owner has not been assigned a store yet. Assign one from the{' '}
                  <Link to="/admin/stores" className="font-medium text-brand-500 hover:text-brand-600">
                    stores page
                  </Link>
                  .
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
