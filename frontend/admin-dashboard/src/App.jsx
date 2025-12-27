import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import OrdersManagement from './pages/OrdersManagement';
import TableManagement from './pages/TableManagement';
import BillingPage from './pages/BillingPage';
import MenuManagement from './pages/MenuManagement';
import Analytics from './pages/Analytics';
import { connectSocket } from './services/socket';
import './App.css';

function App() {
  useEffect(() => {
    // Connect socket on mount
    const socket = connectSocket();

    return () => {
      // Cleanup on unmount
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<OrdersManagement />} />
          <Route path="tables" element={<TableManagement />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="menu" element={<MenuManagement />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;