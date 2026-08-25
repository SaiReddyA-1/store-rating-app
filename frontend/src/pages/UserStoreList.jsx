import { useCallback, useEffect, useState } from 'react';
import { ArrowUpDown, Search, Store as StoreIcon, X } from 'lucide-react';
import api, { errorMessage } from '../api/axiosInstance.js';
import StarRating from '../components/StarRating.jsx';
import { Alert, EmptyState, PageLoader } from '../components/ui.jsx';
import useDebounce from '../utils/useDebounce.js';

const SORT_OPTIONS = [
  { value: 'name:asc', label: 'Name A to Z' },
  { value: 'name:desc', label: 'Name Z to A' },
  { value: 'rating:desc', label: 'Highest rated' },
  { value: 'rating:asc', label: 'Lowest rated' },
];

export default function UserStoreList() {
  const [search, setSearch] = useState('');
  const [sortValue, setSortValue] = useState('name:asc');
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [banner, setBanner] = useState('');

  const debouncedSearch = useDebounce(search);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    const [sortBy, order] = sortValue.split(':');
    try {
      const { data } = await api.get('/stores', {
        params: { search: debouncedSearch || undefined, sortBy, order },
      });
      setStores(data);
    } catch (err) {
      setError(errorMessage(err, 'Unable to load stores.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sortValue]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const submitRating = async (storeId, value) => {
    setSavingId(storeId);
    setError('');
    try {
      const { data } = await api.post(`/stores/${storeId}/rate`, { value });
      // Patch the single row in place so the list does not flash a full reload.
      setStores((prev) =>
        prev.map((s) =>
          s.id === storeId
            ? {
                ...s,
                userSubmittedRating: data.rating.value,
                overallRating: data.overallRating,
                totalRatings: data.totalRatings,
              }
            : s
        )
      );
      setBanner('Your rating has been saved.');
      setTimeout(() => setBanner(''), 2500);
    } catch (err) {
      setError(errorMessage(err, 'Unable to save your rating.'));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Stores</h1>
        <p className="mt-1 text-sm text-muted">
          Search by store name or address, then submit or change your rating.
        </p>
      </div>

      <Alert kind="success" className="mb-4">
        {banner}
      </Alert>
      <Alert kind="error" className="mb-4">
        {error}
      </Alert>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by store name or address"
            aria-label="Search stores by name or address"
            className="input pl-9 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:bg-surface-3 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="relative sm:w-56">
          <ArrowUpDown
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <select
            value={sortValue}
            onChange={(e) => setSortValue(e.target.value)}
            aria-label="Sort stores"
            className="input pl-9"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <PageLoader label="Loading stores" />}

      {!loading && stores.length === 0 && (
        <div className="card">
          <EmptyState
            icon={StoreIcon}
            title="No stores found"
            description={
              debouncedSearch
                ? `Nothing matches "${debouncedSearch}". Try a different name or address.`
                : 'No stores have been registered on the platform yet.'
            }
          />
        </div>
      )}

      {!loading && stores.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stores.map((store) => (
            <article key={store.id} className="card flex flex-col p-5">
              <h2 className="text-[15px] font-semibold text-ink">{store.name}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{store.address}</p>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">
                    Overall rating
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    {store.overallRating === null ? (
                      <span className="text-sm text-muted">No ratings yet</span>
                    ) : (
                      <>
                        <StarRating
                          currentRating={Math.round(store.overallRating)}
                          readOnly
                          size="sm"
                        />
                        <span className="text-sm font-semibold tabular-nums text-ink">
                          {store.overallRating.toFixed(1)}
                        </span>
                        <span className="text-xs text-muted">({store.totalRatings})</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-md bg-surface-3 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">
                    Your rating
                  </p>
                  {store.userSubmittedRating && (
                    <span className="badge bg-brand-50 text-brand-700">
                      {store.userSubmittedRating} of 5
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <StarRating
                    currentRating={store.userSubmittedRating ?? 0}
                    onRatingSubmit={(value) => submitRating(store.id, value)}
                    disabled={savingId === store.id}
                    size="lg"
                  />
                  <span className="text-xs text-muted">
                    {savingId === store.id
                      ? 'Saving'
                      : store.userSubmittedRating
                        ? 'Tap to change'
                        : 'Tap to rate'}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
