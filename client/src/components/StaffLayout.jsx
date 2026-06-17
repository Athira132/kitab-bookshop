import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import './StaffLayout.css';

function StaffLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <Topbar />
        <div className="app-content">
          {children}
        </div>
      </div>
    </div>
  );
}

export default StaffLayout;
