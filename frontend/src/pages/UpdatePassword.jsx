import { useState } from 'react';
import api, { errorMessage } from '../api/axiosInstance.js';
import FormField from '../components/FormField.jsx';
import { Alert, Spinner } from '../components/ui.jsx';
import { RULES, runValidators, validatePassword, validateRequired } from '../utils/validators.js';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

/** Available to all three roles, as the brief requires. */
export default function UpdatePassword() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validators = {
    currentPassword: (v) => validateRequired(v, 'Current password'),
    newPassword: validatePassword,
    confirmPassword: (v) => (v === values.newPassword ? '' : 'Passwords do not match.'),
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    setSuccess('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');

    const { errors: found, isValid } = runValidators(values, validators);
    setErrors(found);
    if (!isValid) return;

    setSubmitting(true);
    try {
      const { data } = await api.patch('/auth/update-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setSuccess(data.message || 'Password updated successfully.');
      setValues(EMPTY);
    } catch (error) {
      setFormError(errorMessage(error, 'Unable to update your password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Update password</h1>
        <p className="mt-1 text-sm text-muted">
          Choose a new password for your account. You stay signed in afterwards.
        </p>
      </div>

      <div className="card p-6">
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <Alert kind="error">{formError}</Alert>
          <Alert kind="success">{success}</Alert>

          <FormField
            label="Current password"
            name="currentPassword"
            type="password"
            value={values.currentPassword}
            onChange={onChange}
            error={errors.currentPassword}
            autoComplete="current-password"
          />

          <FormField
            label="New password"
            name="newPassword"
            type="password"
            value={values.newPassword}
            onChange={onChange}
            error={errors.newPassword}
            hint={RULES.password}
            autoComplete="new-password"
            maxLength={16}
          />

          <FormField
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            value={values.confirmPassword}
            onChange={onChange}
            error={errors.confirmPassword}
            autoComplete="new-password"
            maxLength={16}
          />

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? 'Updating' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}
