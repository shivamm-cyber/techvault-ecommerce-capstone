import React, { useState } from 'react';
import { Lock, Mail, User as UserIcon, KeyRound } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ onSuccess }) {
  const { login, register, demoLogin, showToast } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        onSuccess(u.role === 'admin' ? 'admin' : 'home');
      } else if (mode === 'register') {
        await register(name, email, password);
        onSuccess('home');
      } else {
        await api.resetPassword({ email, newPassword: password });
        showToast('Password updated! Please log in.');
        setMode('login');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 shadow-lg p-7">
      <div className="flex rounded-xl bg-slate-100 p-1 mb-6 text-xs font-bold">
        {[
          { id: 'login', label: 'Sign In' },
          { id: 'register', label: 'Create Account' },
          { id: 'reset', label: 'Reset Password' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setMode(tab.id)}
            className={`flex-1 py-2 rounded-lg transition ${
              mode === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <h2 className="text-2xl font-extrabold text-slate-900">
        {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Account' : 'Reset Password'}
      </h2>
      <p className="text-xs text-slate-500 mt-1">
        Secured with bcrypt password hashing &amp; JWT RBAC tokens.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === 'register' && (
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shivam Kumar"
                className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@techvault.io"
              className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            {mode === 'reset' ? 'New Password (min 6 chars)' : 'Password'}
          </label>
          <div className="relative">
            {mode === 'reset' ? (
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            ) : (
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            )}
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm transition shadow"
        >
          {loading
            ? 'Processing...'
            : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
                ? 'Register & Sign In'
                : 'Update Password'}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200 space-y-2">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Instant Evaluator Access</p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => demoLogin('customer').then(() => onSuccess('home'))}
            className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800"
          >
            Customer Demo
          </button>
          <button
            type="button"
            onClick={() => demoLogin('admin').then(() => onSuccess('admin'))}
            className="py-2 px-3 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-bold text-amber-900"
          >
            Admin Demo
          </button>
        </div>
      </div>
    </div>
  );
}
