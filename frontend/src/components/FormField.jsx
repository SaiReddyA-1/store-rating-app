/**
 * Labelled input with inline error and optional hint.
 * Used by every form so validation messaging looks the same everywhere.
 */
export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error = '',
  hint = '',
  placeholder = '',
  as = 'input',
  options = [],
  autoComplete,
  required = true,
  disabled = false,
  maxLength,
  rows = 3,
}) {
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const cls = `input ${error ? 'input-error' : ''}`;

  const shared = {
    id,
    name,
    value,
    onChange,
    onBlur,
    disabled,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy,
    className: cls,
  };

  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {!required && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </label>

      {as === 'textarea' && (
        <textarea {...shared} rows={rows} placeholder={placeholder} maxLength={maxLength} />
      )}

      {as === 'select' && (
        <select {...shared}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {as === 'input' && (
        <input
          {...shared}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
        />
      )}

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
