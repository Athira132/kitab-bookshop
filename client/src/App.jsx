import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import StaffLayout from './components/StaffLayout';
import RequireStaffAuth from './components/RequireStaffAuth';
import Landing from './pages/Landing';
import StaffLogin from './pages/StaffLogin';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Billing from './pages/Billing';
import Customers from './pages/Customers';
import CustomerBooks from './pages/CustomerBooks';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />

        {/* Staff login (public) */}
        <Route path="/staff/login" element={<StaffLogin />} />

        {/* Staff Routes (protected) */}
        <Route path="/staff/*" element={
          <RequireStaffAuth>
            <StaffLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/staff/dashboard" />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="inventory" element={<Inventory />} />
                <Route path="orders" element={<Orders />} />
                <Route path="billing" element={<Billing />} />
                <Route path="customers" element={<Customers />} />
              </Routes>
            </StaffLayout>
          </RequireStaffAuth>
        } />
        
        {/* Customer Routes */}
        <Route path="/customer/*" element={
          <Routes>
            <Route path="/" element={<Navigate to="/customer/books" />} />
            <Route path="books" element={<CustomerBooks />} />
          </Routes>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
