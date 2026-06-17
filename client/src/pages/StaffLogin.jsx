import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { staffLogin, setStaffToken } from '../services/authService';
import Logo from '../assets/logo.svg';
import '../styles/StaffLogin.css';

function StaffLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both staff ID and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await staffLogin(username.trim(), password);
      setStaffToken(res.data.token);
      navigate('/staff/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="staff-login-container">
      <form className="staff-login-card" onSubmit={handleSubmit}>
        <img src={Logo} alt="Kitab" className="staff-login-logo" />
        <h1 className="staff-login-title">Staff Portal</h1>
        <p className="staff-login-subtitle">Sign in to manage Kitab</p>

        {error && <div className="staff-login-error">{error}</div>}

        <div className="staff-login-field">
          <label>Staff ID</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoFocus
          />
        </div>

        <div className="staff-login-field">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        <button type="submit" className="staff-login-button" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        <button type="button" className="staff-login-back" onClick={() => navigate('/')}>
          Back to home
        </button>
      </form>
    </div>
  );
}

export default StaffLogin;
