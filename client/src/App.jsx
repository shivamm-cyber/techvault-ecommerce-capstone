import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import AuthPage from './pages/AuthPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function StoreShell() {
  const { user, showToast } = useAuth();
  const [route, setRoute] = useState({ name: 'home', param: null });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const navigate = (name, param = null) => {
    setRoute({ name, param });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage onSelectProduct={(id) => navigate('product', id)} />;
      case 'product':
        return <ProductDetailPage productId={route.param} onBack={() => navigate('home')} />;
      case 'auth':
        return <AuthPage onSuccess={(dest) => navigate(dest)} />;
      case 'orders':
        return <OrdersPage />;
      case 'profile':
        return <ProfilePage onSelectProduct={(id) => navigate('product', id)} />;
      case 'admin':
        return <AdminDashboardPage />;
      default:
        return <NotFoundPage onHome={() => navigate('home')} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar route={route} navigate={navigate} onOpenCart={() => setCartOpen(true)} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-7">
        {renderPage()}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 px-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <span>TechVault MERN E-Commerce Platform &bull; K.R. Mangalam University Capstone</span>
          <span className="font-mono">SHIVAM (Roll No: 2501660042)</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          if (!user) {
            setCartOpen(false);
            showToast('Please sign in first to check out.', 'error');
            navigate('auth');
            return;
          }
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onOrderSuccess={() => {
          setCheckoutOpen(false);
          navigate('orders');
        }}
      />

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreShell />
    </AuthProvider>
  );
}
