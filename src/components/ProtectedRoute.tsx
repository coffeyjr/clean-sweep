import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';

export const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-500">Checking session...</p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/dashboard/login" replace />;
  }

  return children;
};
