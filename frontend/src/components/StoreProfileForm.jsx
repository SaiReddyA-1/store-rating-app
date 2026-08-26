import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/axiosInstance.js';
import FormField from './FormField.jsx';
import { Alert, Spinner } from './ui.jsx';
import { RULES, runValidators, validateAddress, validateEmail, validateName } from '../utils/validators.js';

const EMPTY = { name: '', email: '', address: '' };

/**
 * Create or edit the store owned by the signed in store owner.
 *
 * Passing a store switches it to edit mode and prefills the fields, otherwise
 * it creates one. Used both inline on an empty dashboard and inside the Edit
 * dialog, so the field rules only exist in one place.
 */
export default function StoreProfileForm({
  store = null,
  formId = 'store-profile-form',
  showSubmit = true,
  onSaved,
}) {
  const isEdit = Boolean(store);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setValues(store ? { name: store.name, email: store.email, address: store.address } : EMPTY);
    setErrors({});
    setFormError('');
  }, [store]);

  const validators = { name: validateName, email: validateEmail, address: validateAddress };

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

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      address: values.address.trim(),
    };

    setSubmitting(true);
    try {
      const { data } = isEdit
        ? await api.patch('/owner/store', payload)
        : await api.post('/owner/store', payload);
      onSaved(data.message, data.store);
    } catch (err) {
      setFormError(errorMessage(err, 'Unable to save your store profile.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form id={formId} onSubmit={onSubmit} noValidate className="space-y-4">
      <Alert kind="error">{formError}</Alert>

      <FormField
        label="Store name"
        name="name"
        value={values.name}
        onChange={onChange}
        onBlur={onBlur}
        error={errors.name}
        hint={RULES.name}
        placeholder="The name customers will search for"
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
        placeholder="contact@yourstore.com"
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
        placeholder="Shop number, street, city, state and postcode"
        maxLength={400}
      />

      {/* Off when a dialog supplies its own footer button targeting this form by id. */}
      {showSubmit && (
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting && <Spinner className="h-4 w-4" />}
          {submitting ? 'Saving' : isEdit ? 'Save changes' : 'Create store profile'}
        </button>
      )}
    </form>
  );
}
