import { AlertCircle, CheckCircle2, Inbox, Loader2 } from 'lucide-react';
import { ROLE_LABELS } from '../context/AuthContext.jsx';

export function Spinner({ className = 'w-5 h-5' }) {
  return <Loader2 className={`${className} animate-spin text-muted`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3">
      <Spinner className="h-6 w-6" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

/** Inline banner for form and request level feedback. */
export function Alert({ kind = 'error', children, className = '' }) {
  if (!children) return null;
  const styles = {
    error: 'border-danger/30 bg-brand-50 text-danger',
    success: 'border-success/30 bg-success/5 text-success',
    info: 'border-line bg-surface-3 text-ink',
  };
  const Icon = kind === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm ${styles[kind]} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function EmptyState({ title, description, icon: Icon = Inbox, action = null }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <Icon className="h-7 w-7 text-zinc-300" aria-hidden="true" />
      <p className="text-sm font-medium text-ink">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action}
    </div>
  );
}

/** Dashboard metric card. Flat, hairline border, no shadow. */
export function StatCard({ label, value, icon: Icon, loading = false }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {Icon && (
          <span className="rounded-md bg-brand-50 p-1.5">
            <Icon className="h-4 w-4 text-brand-500" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-ink tabular-nums">
        {loading ? <span className="text-zinc-300">--</span> : value}
      </p>
    </div>
  );
}

const ROLE_STYLES = {
  ADMIN: 'bg-brand-50 text-brand-700',
  STORE_OWNER: 'bg-amber-50 text-amber-700',
  NORMAL_USER: 'bg-surface-3 text-ink',
};

export function RoleBadge({ role }) {
  return (
    <span className={`badge ${ROLE_STYLES[role] ?? ROLE_STYLES.NORMAL_USER}`}>
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

/** Renders a numeric rating, or a neutral placeholder when there are none. */
export function RatingValue({ value, className = '' }) {
  if (value === null || value === undefined) {
    return <span className={`text-sm text-muted ${className}`}>No ratings yet</span>;
  }
  return (
    <span className={`text-sm font-semibold tabular-nums text-ink ${className}`}>
      {Number(value).toFixed(1)}
    </span>
  );
}
