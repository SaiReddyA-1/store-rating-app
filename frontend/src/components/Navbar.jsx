import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Menu, Star, X } from 'lucide-react';
import { useAuth, ROLE_LABELS, homeRouteFor } from '../context/AuthContext.jsx';

const LINKS_BY_ROLE = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/stores', label: 'Stores' },
  ],
  NORMAL_USER: [{ to: '/stores', label: 'Stores' }],
  STORE_OWNER: [{ to: '/owner/dashboard', label: 'Dashboard' }],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const links = LINKS_BY_ROLE[user.role] ?? [];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-surface-3 text-ink' : 'text-muted hover:bg-surface-3 hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to={homeRouteFor(user.role)} className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-500">
              <Star className="h-4 w-4 fill-white text-white" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-ink">StoreRate</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <div className="text-right leading-tight">
            <p className="max-w-[200px] truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="text-xs text-muted">{ROLE_LABELS[user.role]}</p>
          </div>
          <NavLink to="/update-password" className="btn-secondary btn-sm" title="Update password">
            <KeyRound className="h-3.5 w-3.5" />
            Password
          </NavLink>
          <button type="button" onClick={handleLogout} className="btn-primary btn-sm">
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="btn-ghost btn-sm md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-surface px-4 py-3 md:hidden">
          <div className="mb-3 border-b border-line pb-3">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="text-xs text-muted">{ROLE_LABELS[user.role]}</p>
          </div>
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            <NavLink to="/update-password" className={linkClass} onClick={() => setOpen(false)}>
              Update password
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 rounded-md px-3 py-1.5 text-left text-sm font-medium text-danger hover:bg-brand-50"
            >
              Log out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
