import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PageSkeleton } from '../ui';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, adminUser, loading, adminLoading } = useSelector((s) => s.auth);
  const location = useLocation();

  if (requireAdmin) {
    if (adminLoading) {
      return (
        <div className="min-h-screen bg-surface">
          <PageSkeleton />
        </div>
      );
    }
    if (!adminUser || adminUser.role !== 'admin') {
      return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
    }
    return children;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface">
        <PageSkeleton />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute;
