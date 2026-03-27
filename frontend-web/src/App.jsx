import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Screens
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import BloodRequestsScreen from './screens/BloodRequestsScreen';
import CreateRequestScreen from './screens/CreateRequestScreen';
import DonationsScreen from './screens/DonationsScreen';
import LogDonationScreen from './screens/LogDonationScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import InventoryScreen from './screens/InventoryScreen';
import ProfileScreen from './screens/ProfileScreen';

function PrivateRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (requireAdmin && user.role !== 'admin') return <Navigate to="/home" replace />;

  return children;
}

function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  if (!user || ['/login', '/register'].includes(location.pathname)) return null;

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <div className="bottom-nav">
      <button className={`nav-item ${isActive('/home') ? 'active' : ''}`} onClick={() => navigate('/home')}>
        <span className="nav-icon">🏠</span>
        <span>Home</span>
      </button>
      <button className={`nav-item ${isActive('/requests') ? 'active' : ''}`} onClick={() => navigate('/requests')}>
        <span className="nav-icon">📋</span>
        <span>Requests</span>
      </button>
      <button className={`nav-item ${isActive('/donations') ? 'active' : ''}`} onClick={() => navigate('/donations')}>
        <span className="nav-icon">❤️</span>
        <span>Donations</span>
      </button>
      {user.role === 'admin' && (
        <button className={`nav-item ${isActive('/admin') ? 'active' : ''}`} onClick={() => navigate('/admin')}>
          <span className="nav-icon">🛡️</span>
          <span>Admin</span>
        </button>
      )}
    </div>
  );
}

function AppRoutes() {
  return (
    <div className="app-container">
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/register" element={<RegisterScreen />} />

        {/* Protected User Routes */}
        <Route path="/home" element={<PrivateRoute><HomeScreen /></PrivateRoute>} />
        <Route path="/requests" element={<PrivateRoute><BloodRequestsScreen /></PrivateRoute>} />
        <Route path="/requests/create" element={<PrivateRoute><CreateRequestScreen /></PrivateRoute>} />
        <Route path="/donations" element={<PrivateRoute><DonationsScreen /></PrivateRoute>} />
        <Route path="/donations/log" element={<PrivateRoute><LogDonationScreen /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><ProfileScreen /></PrivateRoute>} />

        {/* Protected Admin Routes */}
        <Route path="/admin" element={<PrivateRoute requireAdmin><AdminDashboardScreen /></PrivateRoute>} />
        <Route path="/admin/inventory" element={<PrivateRoute requireAdmin><InventoryScreen /></PrivateRoute>} />

        {/* Default */}
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
