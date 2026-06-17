import { useLocation } from 'react-router-dom';
import './Topbar.css';

const titles = {
  '/staff/dashboard': 'Dashboard',
  '/staff/inventory': 'Inventory',
  '/staff/orders': 'Orders',
  '/staff/billing': 'Billing',
  '/staff/customers': 'Customers',
};

function Topbar() {
  const { pathname } = useLocation();

  return (
    <header className="topbar">
      <span className="topbar-title">{titles[pathname] || 'Kitab'}</span>
      <div className="topbar-right">
        <span className="topbar-shop">📍 Palakkad, Kerala</span>
      </div>
    </header>
  );
}

export default Topbar;
