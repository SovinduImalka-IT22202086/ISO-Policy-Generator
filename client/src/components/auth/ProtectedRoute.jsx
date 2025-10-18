import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children, requireAuth = true }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (requireAuth && !isAuthenticated) {
    // During local development allow bypassing auth so developers can access
    // protected pages without a full auth backend. Production behavior
    // remains unchanged.
    if (import.meta.env && import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('ProtectedRoute: bypassing auth in development mode');
      return children;
    }

    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // Redirect to dashboard if already authenticated (for auth pages)
  if (!requireAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;