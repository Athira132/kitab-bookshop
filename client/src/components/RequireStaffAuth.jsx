import { Navigate } from 'react-router-dom';
import { isStaffLoggedIn } from '../services/authService';

function RequireStaffAuth({ children }) {
  if (!isStaffLoggedIn()) {
    return <Navigate to="/staff/login" replace />;
  }
  return children;
}

export default RequireStaffAuth;
