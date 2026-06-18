import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Resources from './pages/Resources';
import ResourceDetail from './pages/ResourceDetail';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import AccessCode from './pages/AccessCode';
import VisitorRegister from './pages/VisitorRegister';
import AdminResources from './pages/AdminResources';
import Reports from './pages/Reports';
import Community from './pages/Community';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Layout>
      {children}
    </Layout>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/resources"
          element={
            <ProtectedRoute>
              <AppLayout>
                <Resources />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/resources/:id"
          element={
            <ProtectedRoute>
              <AppLayout>
                <ResourceDetail />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/booking/:id"
          element={
            <ProtectedRoute>
              <AppLayout>
                <Booking />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute allowedRoles={['resident', 'guest', 'admin']}>
              <AppLayout>
                <MyBookings />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/access/:bookingId"
          element={
            <ProtectedRoute>
              <AppLayout>
                <AccessCode />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/access"
          element={
            <ProtectedRoute>
              <AppLayout>
                <MyBookings />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/visitor"
          element={
            <ProtectedRoute allowedRoles={['admin', 'resident']}>
              <AppLayout>
                <VisitorRegister />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/resources"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppLayout>
                <AdminResources />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppLayout>
                <Reports />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/community"
          element={
            <ProtectedRoute>
              <AppLayout>
                <Community />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
