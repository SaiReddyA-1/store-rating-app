import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, homeRouteFor } from '../context/AuthContext.jsx';
import { PageLoader } from './ui.jsx';

/**
 * Route guard.
 *
 * Waits for the session check before deciding, otherwise a refresh on a
 * protected page would redirect a signed in user to /login. Anonymous visitors
 * go to /login, signed in users on the wrong route go to their own home.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your session" />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={homeRouteFor(user.role)} replace />;
  }

  return children;
}
