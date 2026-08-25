import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RotateCcw } from 'lucide-react';
import api, { errorMessage } from '../api/axiosInstance.js';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import SortableTable from '../components/SortableTable.jsx';
import { Alert, RatingValue, RoleBadge, Spinner } from '../components/ui.jsx';
import useDebounce from '../utils/useDebounce.js';
import {
  RULES,
  runValidators,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators.js';

const EMPTY_FILTERS = { name: '', email: '', address: '', role: 'ALL' };
const EMPTY_USER = { name: '', email: '', address: '', password: '', role: 'NORMAL_USER' };

const ROLE_OPTIONS = [
  { value: 'ALL', label: 'All roles' },
  { value: 'ADMIN', label: 'System Administrator' },
  { value: 'NORMAL_USER', label: 'Normal User' },
  { value: 'STORE_OWNER', label: 'Store Owner' },
];

export default function AdminUsers() {
  const navigate = useNavigate();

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

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/users', {
        params: {
          name: debouncedName || undefined,
          email: debouncedEmail || undefined,
          address: debouncedAddress || undefined,
          role: filters.role !== 'ALL' ? filters.role : undefined,
          sortBy: sort.sortBy,
          order: sort.order,
        },
      });
      setRows(data);
    } catch (err) {
      setError(errorMessage(err, 'Unable to load users.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedName, debouncedEmail, debouncedAddress, filters.role, sort.sortBy, sort.order]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Clicking the active column flips direction, a new column starts ascending.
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
        header: 'Name',
        render: (row) => <span className="font-medium text-ink">{row.name}</span>,
      },
      { key: 'email', header: 'Email', render: (row) => <span className="text-muted">{row.email}</span> },
      {
        key: 'address',
        header: 'Address',
        render: (row) => (
          <span className="block max-w-[280px] truncate text-muted" title={row.address}>
            {row.address}
          </span>
        ),
      },
      { key: 'role', header: 'Role', render: (row) => <RoleBadge role={row.role} /> },
      {
        key: 'rating',
        header: 'Rating',
        sortable: false,
        render: (row) =>
          row.role === 'STORE_OWNER' ? (
            <RatingValue value={row.rating} />
          ) : (
            <span className="text-muted">--</span>
          ),
      },
    ],
    []
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Users</h1>
          <p className="mt-1 text-sm text-muted">
            {loading ? 'Loading' : `${rows.length} user${rows.length === 1 ? '' : 's'}`} on the
            platform. Store owners show the average rating of the store they manage.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add user
        </button>
      </div>

      <Alert kind="success" className="mb-4">
        {banner}
      </Alert>
      <Alert kind="error" className="mb-4">
        {error}
      </Alert>

      <div className="card mb-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FormField
            label="Filter by name"
            name="name"
            value={filters.name}
            onChange={onFilter}
            placeholder="Search names"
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
          <FormField
            label="Filter by role"
            name="role"
            as="select"
            value={filters.role}
            onChange={onFilter}
            options={ROLE_OPTIONS}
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
          emptyTitle="No users match these filters"
          emptyDescription="Try clearing a filter or searching for something else."
          onRowClick={(row) => navigate(`/admin/users/${row.id}`)}
        />
      </div>

      <AddUserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(message) => {
          setBanner(message);
          setModalOpen(false);
          fetchUsers();
        }}
      />
    </div>
  );
}

function AddUserModal({ open, onClose, onCreated }) {
  const [values, setValues] = useState(EMPTY_USER);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validators = {
    name: validateName,
    email: validateEmail,
    address: validateAddress,
    password: validatePassword,
  };

  const reset = () => {
    setValues(EMPTY_USER);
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
    if (errors[name] && validators[name] && !validators[name](value)) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const onBlur = (e) => {
    const { name, value } = e.target;
    if (validators[name]) setErrors((prev) => ({ ...prev, [name]: validators[name](value) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const { errors: found, isValid } = runValidators(values, validators);
    setErrors(found);
    if (!isValid) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/admin/users', {
        name: values.name.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        password: values.password,
        role: values.role,
      });
      reset();
      onCreated(data.message || 'User created successfully.');
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to create this user.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add a new user"
      description="Create a normal user, a store owner or another administrator."
      footer={
        <>
          <button type="button" onClick={close} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" form="add-user-form" disabled={submitting} className="btn-primary">
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? 'Creating' : 'Create user'}
          </button>
        </>
      }
    >
      <form id="add-user-form" onSubmit={onSubmit} noValidate className="space-y-4">
        <Alert kind="error">{formError}</Alert>

        <FormField
          label="Full name"
          name="name"
          value={values.name}
          onChange={onChange}
          onBlur={onBlur}
          error={errors.name}
          hint={RULES.name}
          maxLength={60}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={onChange}
          onBlur={onBlur}
          error={errors.email}
        />
        <FormField
          label="Address"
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
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={onChange}
          onBlur={onBlur}
          error={errors.password}
          hint={RULES.password}
          maxLength={16}
        />
        <FormField
          label="Role"
          name="role"
          as="select"
          value={values.role}
          onChange={onChange}
          options={ROLE_OPTIONS.filter((o) => o.value !== 'ALL')}
        />
      </form>
    </Modal>
  );
}
