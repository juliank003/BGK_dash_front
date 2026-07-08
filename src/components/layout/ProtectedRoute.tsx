import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoading } from '../ui/LoadingState';

interface ProtectedRouteProps {
  requiredRole?: 'admin' | 'game_master' | 'cafe_owner';
}

const roleHome = {
  admin: '/admin/dashboard',
  game_master: '/gm/dashboard',
  cafe_owner: '/owner/dashboard',
};

export function ProtectedRoute({ requiredRole }: ProtectedRouteProps) {
  const { user, token } = useAuth();

  if (!token) return <Navigate to="/login" replace />;
  if (!user) return <PageLoading />;

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={roleHome[user.role] ?? '/login'} replace />;
  }

  return <Outlet />;
}
