import { Link } from 'react-router-dom';
import { useAuth, homeRouteFor } from '../context/AuthContext.jsx';

export default function NotFound() {
  const { user } = useAuth();
  const home = user ? homeRouteFor(user.role) : '/login';

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold text-brand-500">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        The page you are looking for does not exist or you do not have access to it.
      </p>
      <Link to={home} className="btn-primary mt-6">
        Back to safety
      </Link>
    </div>
  );
}
