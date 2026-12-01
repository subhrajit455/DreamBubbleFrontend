import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import CartDrawer from './components/customer/CartDrawer';
import WhatsAppChatbox from './components/customer/WhatsAppChatbox';
import OrderSuccessModal from './components/customer/OrderSuccessModal';
import CustomerHome from './pages/CustomerHome';
import OutletsPage from './pages/OutletsPage';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/common/ProtectedRoute';

// Admin Portal
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import CategoryManagement from './components/admin/CategoryManagement';
import OutletManagement from './components/admin/OutletManagement';
import ProductManagement from './components/admin/ProductManagement';
import InventoryManagement from './components/admin/InventoryManagement';
import OrderManagement from './components/admin/OrderManagement';

// Outlet Portal
import OutletLayout from './components/outlet/OutletLayout';
import OutletDashboard from './components/outlet/OutletDashboard';
import OutletOrders from './components/outlet/OutletOrders';
import OutletInventory from './components/outlet/OutletInventory';
import OutletMenu from './components/outlet/OutletMenu';
import OutletSettings from './components/outlet/OutletSettings';

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isOutletPortal = location.pathname.startsWith('/outlet') && location.pathname !== '/outlets';
  const isLoginPage = location.pathname === '/login';
  const isMobileAppHome = location.pathname === '/';
  const isCustomerRoute = !isAdmin && !isOutletPortal && !isLoginPage;
  const isStorefront = isCustomerRoute && !isMobileAppHome;

  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [whatsappUrl, setWhatsappUrl] = useState(null);

  const handleOrderSuccess = (order, waUrl) => {
    setConfirmedOrder(order);
    setWhatsappUrl(waUrl);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans text-ink antialiased relative z-10 ${isStorefront ? 'storefront-theme' : ''} ${(isAdmin || isOutletPortal) ? 'page-overlay' : ''}`}>
      
      {/* Top Customer Navbar: Rendered ONLY on customer storefront routes */}
      {isStorefront && <Navbar />}

      {/* Main Content */}
      <main className="flex-1">
        <Routes>
          {/* Customer Portal Routes */}
          <Route path="/" element={<CustomerHome />} />
          <Route path="/outlets" element={<OutletsPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Portal Routes (Protected: Admin clearance required) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="outlets" element={<OutletManagement />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="inventory" element={<InventoryManagement />} />
            <Route path="orders" element={<OrderManagement />} />
          </Route>

          {/* Outlet Portal Routes (Protected: Outlet manager or Admin preview) */}
          <Route
            path="/outlet"
            element={
              <ProtectedRoute requiredRole={['outlet', 'admin']}>
                <OutletLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OutletDashboard />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="inventory" element={<OutletInventory />} />
            <Route path="orders" element={<OutletOrders />} />
            <Route path="menu" element={<OutletMenu />} />
            <Route path="settings" element={<OutletSettings />} />
          </Route>
        </Routes>
      </main>

      {/* Footer on Customer views */}
      {isStorefront && <Footer />}

      {/* Cart Drawer */}
      {isStorefront && <CartDrawer onOrderSuccess={handleOrderSuccess} />}

      {/* Floating Interactive WhatsApp Order Chatbox */}
      {isCustomerRoute && <WhatsAppChatbox onOrderSuccess={handleOrderSuccess} />}

      {/* Order Success Modal */}
      {confirmedOrder && (
        <OrderSuccessModal
          order={confirmedOrder}
          whatsappUrl={whatsappUrl}
          onClose={() => {
            setConfirmedOrder(null);
            setWhatsappUrl(null);
          }}
        />
      )}

    </div>
  );
}
