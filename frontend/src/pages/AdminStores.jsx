import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RotateCcw } from 'lucide-react';
import api, { errorMessage } from '../api/axiosInstance.js';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import SortableTable from '../components/SortableTable.jsx';
import StarRating from '../components/StarRating.jsx';
import { Alert, RatingValue, Spinner } from '../components/ui.jsx';
import useDebounce from '../utils/useDebounce.js';
import {
  RULES,
  runValidators,
  validateAddress,
  validateEmail,
  validateName,
  validateRequired,
} from '../utils/validators.js';

const EMPTY_FILTERS = { name: '', email: '', address: '' };
const EMPTY_STORE = { name: '', email: '', address: '', ownerId: '' };

export default function AdminStores() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [banner, setBanner] = useState('');

  const debouncedName = useDebounce(filters.name);
  const debouncedEmail = useDebounce(filters.email);
  const debouncedAddress = useDebounce(filters.address);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/stores', {
        params: {
          name: debouncedName || undefined,
          email: debouncedEmail || undefined,
          address: debouncedAddress || undefined,
          sortBy: sort.sortBy,
          order: sort.order,
        },
      });
      setRows(data);
    } catch (err) {
      setError(errorMessage(err, 'Unable to load stores.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedName, debouncedEmail, debouncedAddress, sort.sortBy, sort.order]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const onSort = (key) =>
    setSort((s) => ({
      sortBy: key,
      order: s.sortBy === key && s.order === 'asc' ? 'desc' : 'asc',
    }));

  const onFilter = (e) => {
    const { name, value } = e.target;
    setFilters((f) => ({ ...f, [name]: value }));
  };

  const filtersActive = useMemo(
    () => JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS),
    [filters]
  );

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Store name',
        render: (row) => <span className="font-medium text-ink">{row.name}</span>,
      },
      {
        key: 'email',
        header: 'Email',
        render: (row) => <span className="text-muted">{row.email}</span>,
      },
      {
        key: 'address',
        header: 'Address',
        render: (row) => (
          <span className="block max-w-[260px] truncate text-muted" title={row.address}>
            {row.address}
          </span>
        ),
      },
      {
        key: 'owner',
        header: 'Owner',
        sortable: false,
        render: (row) =>
          row.owner ? (
            <Link
              to={`/admin/users/${row.owner.id}`}
              className="text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              {row.owner.name}
            </Link>
          ) : (
            <span className="text-muted">Unassigned</span>
          ),
      },
      {
        key: 'rating',
        header: 'Rating',
        render: (row) => (
          <span className="flex items-center gap-2">
            {row.rating !== null && (
              <StarRating currentRating={Math.round(row.rating)} readOnly size="sm" />
            )}
            <RatingValue value={row.rating} />
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Stores</h1>
          <p className="mt-1 text-sm text-muted">
            {loading ? 'Loading' : `${rows.length} store${rows.length === 1 ? '' : 's'}`} registered,
            each showing its overall rating.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add store
        </button>
      </div>

      <Alert kind="success" className="mb-4">
        {banner}
      </Alert>
      <Alert kind="error" className="mb-4">
        {error}
      </Alert>

      <div className="card mb-4 p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <FormField
            label="Filter by name"
            name="name"
            value={filters.name}
            onChange={onFilter}
            placeholder="Search store names"
            required={false}
          />
          <FormField
            label="Filter by email"
            name="email"
            value={filters.email}
            onChange={onFilter}
            placeholder="Search emails"
            required={false}
          />
          <FormField
            label="Filter by address"
            name="address"
            value={filters.address}
            onChange={onFilter}
            placeholder="Search addresses"
            required={false}
          />
        </div>

        {filtersActive && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="btn-ghost btn-sm mt-3"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        <SortableTable
          columns={columns}
          rows={rows}
          sort={sort}
          onSort={onSort}
          loading={loading}
          emptyTitle="No stores match these filters"
          emptyDescription="Try clearing a filter or adding a new store."
        />
      </div>

      <AddStoreModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(message) => {
          setBanner(message);
          setModalOpen(false);
          fetchStores();
        }}
      />
    </div>
  );
}

function AddStoreModal({ open, onClose, onCreated }) {
  const [values, setValues] = useState(EMPTY_STORE);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(false);

  // Every store binds to exactly one owner, so the form offers only store
  // owners who do not already manage a store.
  useEffect(() => {
    if (!open) return;
    setLoadingOwners(true);
    api
      .get('/admin/store-owners')
      .then(({ data }) => setOwners(data))
      .catch((err) => setFormError(errorMessage(err, 'Unable to load store owners.')))
      .finally(() => setLoadingOwners(false));
  }, [open]);

  const validators = {
    name: validateName,
    email: validateEmail,
    address: validateAddress,
    ownerId: (v) => validateRequired(v, 'Store owner'),
  };

  const reset = () => {
    setValues(EMPTY_STORE);
    setErrors({});
    setFormError('');
  };

  const close = () => {
    reset();
    onClose();
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name] && !validators[name](value)) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const onBlur = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: validators[name](value) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const { errors: found, isValid } = runValidators(values, validators);
    setErrors(found);
    if (!isValid) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/admin/stores', {
        name: values.name.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        ownerId: values.ownerId,
      });
      reset();
      onCreated(data.message || 'Store created successfully.');
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to create this store.'));
    } finally {
      setSubmitting(false);
    }
  };

  const ownerOptions = [
    { value: '', label: loadingOwners ? 'Loading owners' : 'Select a store owner' },
    ...owners.map((o) => ({ value: o.id, label: `${o.name} (${o.email})` })),
  ];

  const noOwners = !loadingOwners && owners.length === 0;

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add a new store"
      description="Register a store and assign it to a store owner."
      footer={
        <>
          <button type="button" onClick={close} className="btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            form="add-store-form"
            disabled={submitting || noOwners}
            className="btn-primary"
          >
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? 'Creating' : 'Create store'}
          </button>
        </>
      }
    >
      <form id="add-store-form" onSubmit={onSubmit} noValidate className="space-y-4">
        <Alert kind="error">{formError}</Alert>

        {noOwners && (
          <Alert kind="info">
            Every store needs an owner, and all existing store owners already manage one. Create a
            new user with the Store Owner role on the{' '}
            <Link to="/admin/users" className="font-medium underline">
              users page
            </Link>{' '}
            first.
          </Alert>
        )}

        <FormField
          label="Store name"
          name="name"
          value={values.name}
          onChange={onChange}
          onBlur={onBlur}
          error={errors.name}
          hint={RULES.name}
          maxLength={60}
        />
        <FormField
          label="Store email"
          name="email"
          type="email"
          value={values.email}
          onChange={onChange}
          onBlur={onBlur}
          error={errors.email}
        />
        <FormField
          label="Store address"
          name="address"
          as="textarea"
          value={values.address}
          onChange={onChange}
          onBlur={onBlur}
          error={errors.address}
          hint={RULES.address}
          maxLength={400}
        />
        <FormField
          label="Store owner"
          name="ownerId"
          as="select"
          value={values.ownerId}
          onChange={onChange}
          onBlur={onBlur}
          error={errors.ownerId}
          options={ownerOptions}
          disabled={noOwners}
        />
      </form>
    </Modal>
  );
}
