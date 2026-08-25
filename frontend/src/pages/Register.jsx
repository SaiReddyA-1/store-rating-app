import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useAuth, homeRouteFor } from '../context/AuthContext.jsx';
import { errorMessage } from '../api/axiosInstance.js';
import FormField from '../components/FormField.jsx';
import { Alert, PageLoader, Spinner } from '../components/ui.jsx';
import {
  RULES,
  runValidators,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators.js';

const EMPTY = { name: '', email: '', address: '', password: '' };

export default function Register() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <PageLoader label="Checking your session" />;
  if (user) return <Navigate to={homeRouteFor(user.role)} replace />;

  const validators = {
    name: validateName,
    email: validateEmail,
    address: validateAddress,
    password: validatePassword,
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    // Clear as soon as the field becomes valid, so the message does not linger
    // while the user is still correcting it.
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
      const created = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        password: values.password,
      });
      navigate(homeRouteFor(created.role), { replace: true });
    } catch (error) {
      setFormError(errorMessage(error, 'Unable to create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-2 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-brand-500">
            <Star className="h-5 w-5 fill-white text-white" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Create your account</h1>
          <p className="mt-1 text-sm text-muted">
            Sign up to browse stores and submit your ratings.
          </p>
        </div>

        <div className="card p-6">
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <Alert kind="error">{formError}</Alert>

            <FormField
              label="Full name"
              name="name"
              value={values.name}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.name}
              hint={RULES.name}
              placeholder="Your full legal name"
              autoComplete="name"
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
              placeholder="you@example.com"
              autoComplete="email"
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
              placeholder="House number, street, city, state and postcode"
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
              placeholder="Create a password"
              autoComplete="new-password"
              maxLength={16}
            />

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting && <Spinner className="h-4 w-4" />}
              {submitting ? 'Creating account' : 'Create account'}
            </button>
          </form>

          <p className="mt-5 border-t border-line pt-4 text-center text-sm text-muted">
            Already registered?{' '}
            <Link to="/login" className="font-medium text-brand-500 hover:text-brand-600">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
