import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useAuth, homeRouteFor } from '../context/AuthContext.jsx';
import { errorMessage } from '../api/axiosInstance.js';
import FormField from '../components/FormField.jsx';
import { Alert, PageLoader, Spinner } from '../components/ui.jsx';
import { validateEmail, validateRequired, runValidators } from '../utils/validators.js';

const DEMO_ACCOUNTS = [
  { label: 'Administrator', email: 'admin@storerate.com', password: 'Admin@1234' },
  { label: 'Store owner', email: 'rajesh.owner@storerate.com', password: 'Owner@1234' },
  { label: 'Normal user', email: 'ananya@example.com', password: 'User@1234' },
];

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(
    params.get('expired') ? 'Your session expired. Please sign in again.' : ''
  );
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <PageLoader label="Checking your session" />;
  if (user) return <Navigate to={homeRouteFor(user.role)} replace />;

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const fillDemo = (account) => {
    setValues({ email: account.email, password: account.password });
    setErrors({});
    setFormError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const { errors: found, isValid } = runValidators(values, {
      email: validateEmail,
      password: (v) => validateRequired(v, 'Password'),
    });
    setErrors(found);
    if (!isValid) return;

    setSubmitting(true);
    try {
      const signedIn = await login(values.email.trim(), values.password);
      navigate(homeRouteFor(signedIn.role), { replace: true });
    } catch (error) {
      setFormError(errorMessage(error, 'Unable to sign in.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-2 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-brand-500">
            <Star className="h-5 w-5 fill-white text-white" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Sign in to rate and manage stores.</p>
        </div>

        <div className="card p-6">
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <Alert kind="error">{formError}</Alert>

            <FormField
              label="Email"
              name="email"
              type="email"
              value={values.email}
              onChange={onChange}
              error={errors.email}
              placeholder="you@example.com"
              autoComplete="email"
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={values.password}
              onChange={onChange}
              error={errors.password}
              placeholder="Enter your password"
              autoComplete="current-password"
            />

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting && <Spinner className="h-4 w-4" />}
              {submitting ? 'Signing in' : 'Sign in'}
            </button>
          </form>

          <p className="mt-5 border-t border-line pt-4 text-center text-sm text-muted">
            New here?{' '}
            <Link to="/register" className="font-medium text-brand-500 hover:text-brand-600">
              Create an account
            </Link>
          </p>
        </div>

        <div className="card mt-4 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Demo accounts
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => fillDemo(a)}
                className="btn-secondary btn-sm"
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
