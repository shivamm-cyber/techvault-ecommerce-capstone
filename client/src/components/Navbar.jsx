import React from 'react';
import {
  Cpu,
  ShoppingCart,
  User,
  Package,
  ShieldCheck,
  LogOut,
  Heart,
  LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ route, navigate, onOpenCart }) {
  const { user, cart, wishlist, demoLogin, logout, showToast } = useAuth();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleDemo = async (role) => {
    try {
      const logged = await demoLogin(role);
      if (logged.role === 'admin') navigate('admin');
      else navigate('home');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Top Evaluator & Demo Switcher Strip */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-sky-500/20 text-sky-400 font-mono px-2 py-0.5 rounded border border-sky-500/30 font-semibold">
              MERN CAPSTONE
            </span>
            <span>
              Student: <strong className="text-white">SHIVAM</strong> | Roll No:{' '}
              <strong className="text-white">2501660042</strong> | K.R. Mangalam University
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Quick Demo:</span>
            <button
              onClick={() => handleDemo('customer')}
              className="bg-slate-800 hover:bg-slate-700 text-sky-400 px-2.5 py-0.5 rounded border border-slate-700 transition font-medium"
            >
              Customer
            </button>
            <button
              onClick={() => handleDemo('admin')}
              className="bg-amber-950/60 hover:bg-amber-900/70 text-amber-300 px-2.5 py-0.5 rounded border border-amber-700/50 transition font-medium"
            >
              Admin
            </button>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-600 to-indigo-700 text-white flex items-center justify-center shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 tracking-tight leading-none text-lg">
                TechVault
              </div>
              <div className="text-[11px] font-mono text-sky-600 font-semibold">
                HARDWARE &amp; SECURITY
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
            <button
              onClick={() => navigate('home')}
              className={`px-3.5 py-2 rounded-lg transition ${
                route.name === 'home'
                  ? 'bg-sky-50 text-sky-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Catalogue
            </button>
            {user && (
              <>
                <button
                  onClick={() => navigate('orders')}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition ${
                    route.name === 'orders'
                      ? 'bg-sky-50 text-sky-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  Orders
                </button>
                <button
                  onClick={() => navigate('profile')}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition ${
                    route.name === 'profile'
                      ? 'bg-sky-50 text-sky-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                  Saved ({wishlist.length})
                </button>
              </>
            )}
            {user?.role === 'admin' && (
              <button
                onClick={() => navigate('admin')}
                className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition ${
                  route.name === 'admin'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Console
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition"
            >
              <ShoppingCart className="w-4 h-4 text-sky-600" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-sky-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {cartCount}
              </span>
            </button>

            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <button
                  onClick={() => navigate('profile')}
                  className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-sky-700"
                >
                  <span className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                    {user.name[0]?.toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate">{user.name}</span>
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate('home');
                  }}
                  title="Logout"
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('auth')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
