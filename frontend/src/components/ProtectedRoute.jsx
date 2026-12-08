import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ role, children }) => {
  const { token, role: userRole } = useAuth();

  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to="/my-parcels" replace />;
  return children;
};

export default ProtectedRoute;
