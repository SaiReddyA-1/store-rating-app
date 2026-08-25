import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth, homeRouteFor } from './context/AuthContext.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import UpdatePassword from './pages/UpdatePassword.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminUserDetail from './pages/AdminUserDetail.jsx';
import AdminStores from './pages/AdminStores.jsx';
import UserStoreList from './pages/UserStoreList.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';
import NotFound from './pages/NotFound.jsx';

/** Chrome shared by every signed in page. */
function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface-2">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

/** Sends "/" to the right place for whoever is signed in. */
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? homeRouteFor(user.role) : '/login'} replace />;
}

const guarded = (roles, element) => (
  <ProtectedRoute allowedRoles={roles}>
    <AppLayout>{element}</AppLayout>
  </ProtectedRoute>
);

const ADMIN = ['ADMIN'];
const USER = ['NORMAL_USER'];
const OWNER = ['STORE_OWNER'];
const ANY = ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'];

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* System Administrator */}
      <Route path="/admin/dashboard" element={guarded(ADMIN, <AdminDashboard />)} />
      <Route path="/admin/users" element={guarded(ADMIN, <AdminUsers />)} />
      <Route path="/admin/users/:id" element={guarded(ADMIN, <AdminUserDetail />)} />
      <Route path="/admin/stores" element={guarded(ADMIN, <AdminStores />)} />

      {/* Normal User */}
      <Route path="/stores" element={guarded(USER, <UserStoreList />)} />

      {/* Store Owner */}
      <Route path="/owner/dashboard" element={guarded(OWNER, <OwnerDashboard />)} />

      {/* Every signed in role */}
      <Route path="/update-password" element={guarded(ANY, <UpdatePassword />)} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
