import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';
import Logo from '../assets/logo.svg';
import { staffLogout } from '../services/authService';

const navItems = [
  { to: '/staff/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/staff/inventory',  icon: '📚', label: 'Inventory' },
  { to: '/staff/orders',     icon: '🛒', label: 'Orders' },
  { to: '/staff/billing',    icon: '🧾', label: 'Assisted Billing' },
  { to: '/staff/customers',  icon: '👥', label: 'Customers' },
];

function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        <img src={Logo} alt="Kitab" className="brand-icon" />
        <div>
          <div className="brand-name">Kitab</div>
          <div className="brand-sub">Inventory & Sales</div>
        </div>
      </div>

      <nav>
        <span className="nav-section">Main</span>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <footer className="sidebar-footer">
        <button className="sidebar-logout" onClick={() => { staffLogout(); navigate('/'); }}>
          ⎋ Log out
        </button>
      </footer>
    </aside>
  );
}

export default Sidebar;
