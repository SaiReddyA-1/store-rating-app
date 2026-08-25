/*
  Client side mirror of backend/src/middleware/validateInput.js.

  The backend stays the source of truth. These exist so the forms can show a
  message under the field as the user types instead of after a round trip.
*/

export const RULES = {
  name: 'Between 20 and 60 characters.',
  address: 'Up to 400 characters.',
  password: '8 to 16 characters, with at least one uppercase letter and one special character.',
  email: 'A valid email address.',
};

export const validateName = (value = '') => {
  const v = value.trim();
  if (!v) return 'Name is required.';
  if (v.length < 20) return `Name must be at least 20 characters. Currently ${v.length}.`;
  if (v.length > 60) return `Name must be at most 60 characters. Currently ${v.length}.`;
  return '';
};

export const validateAddress = (value = '') => {
  const v = value.trim();
  if (!v) return 'Address is required.';
  if (v.length > 400) return `Address must be at most 400 characters. Currently ${v.length}.`;
  return '';
};

export const validateEmail = (value = '') => {
  const v = value.trim();
  if (!v) return 'Email is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
  return '';
};

export const validatePassword = (value = '') => {
  if (!value) return 'Password is required.';
  if (value.length < 8 || value.length > 16) return 'Password must be 8 to 16 characters long.';
  if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter.';
  if (!/[!@#$%^&*]/.test(value)) return 'Password must contain at least one special character.';
  return '';
};

export const validateRequired = (value = '', label = 'This field') =>
  String(value).trim() ? '' : `${label} is required.`;

/**
 * Runs a map of { field: validatorFn } against a values object.
 * Returns { errors, isValid }.
 */
export const runValidators = (values, validators) => {
  const errors = {};
  for (const [field, fn] of Object.entries(validators)) {
    const message = fn(values[field]);
    if (message) errors[field] = message;
  }
  return { errors, isValid: Object.keys(errors).length === 0 };
};
