import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, CreditCard, MapPin, CheckCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CheckoutModal({ isOpen, onClose, onOrderSuccess }) {
  const { user, cart, setCart, showToast } = useAuth();
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('Mock Sandbox Card (Visa **** 4242)');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !user) return;
    const saved = user.addresses?.[0];
    if (saved) {
      setAddress({
        fullName: saved.fullName || user.name,
        phone: saved.phone || '+91 98765 43210',
        addressLine: saved.addressLine || '',
        city: saved.city || '',
        state: saved.state || '',
        postalCode: saved.postalCode || ''
      });
    } else {
      setAddress((prev) => ({ ...prev, fullName: user.name }));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal >= 150 ? 0 : 15;
  const tax = Math.round(subtotal * 0.12);
  const total = subtotal + shipping + tax;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.checkout({ address, paymentMethod });
      setCart([]);
      showToast(`Order ${res.order.id} placed cleanly!`);
      onOrderSuccess(res.order);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h3 className="font-extrabold text-xl text-slate-900">Sandbox Checkout</h3>
            <p className="text-xs text-slate-500">Academic Safe Mode — No real payment is charged</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePlaceOrder} className="mt-4 space-y-4">
          {user?.addresses?.length > 0 && (
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-xs text-sky-900 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Loaded Saved Address ({user.addresses[0].label})</p>
                <p className="text-sky-700 mt-0.5">{user.addresses[0].addressLine}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
              <input
                required
                value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number *</label>
              <input
                required
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Street / Campus Address *</label>
            <input
              required
              value={address.addressLine}
              onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              placeholder="Room / Street / Building"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">City *</label>
              <input
                required
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">State</label>
              <input
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Postal Code *</label>
              <input
                required
                value={address.postalCode}
                onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Payment Simulation Method
            </label>
            <div className="space-y-2">
              {[
                'Mock Sandbox Card (Visa **** 4242)',
                'UPI Test Sandbox (Instant Success)',
                'Cash on Delivery (University Campus)'
              ].map((m) => (
                <label
                  key={m}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-sm cursor-pointer ${
                    paymentMethod === m ? 'border-sky-500 bg-sky-50 font-semibold' : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    checked={paymentMethod === m}
                    onChange={() => setPaymentMethod(m)}
                  />
                  <CreditCard className="w-4 h-4 text-sky-600" />
                  <span>{m}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 text-slate-200 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Order Total ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
            </div>
            <span className="text-lg font-extrabold text-white">${total}</span>
          </div>

          <button
            disabled={submitting}
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 transition shadow"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{submitting ? 'Confirming Order...' : `Confirm Sandbox Order ($${total})`}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
