import React, { useEffect, useState } from 'react';
import { User, MapPin, Heart, Save, ShoppingCart } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage({ onSelectProduct }) {
  const { user, refreshProfile, addToCart, toggleWishlist, showToast } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [address, setAddress] = useState({
    id: 'addr-1',
    label: 'Primary Address',
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: ''
  });
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    if (user.addresses?.[0]) setAddress(user.addresses[0]);
    api.getWishlist().then((res) => setWishlistProducts(res.products || [])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
        <p className="font-bold text-slate-800">Please sign in to view your profile.</p>
      </div>
    );
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({ name, addresses: [address] });
      await refreshProfile();
      showToast('Profile and saved address updated!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <User className="w-5 h-5 text-sky-600" />
          Account &amp; Saved Address
        </h2>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
        </div>

        <div className="text-xs text-slate-500">
          Email: <strong className="text-slate-800">{user.email}</strong> &bull; Role:{' '}
          <strong className="uppercase text-sky-700">{user.role}</strong>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-sky-600" />
            Default Delivery Address
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="Recipient Name"
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              placeholder="Phone"
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <input
            placeholder="Street / Hostel / Apartment"
            value={address.addressLine}
            onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              placeholder="City"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              placeholder="State"
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              placeholder="Postal Code"
              value={address.postalCode}
              onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
        </div>

        <button
          disabled={saving}
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500" />
          Saved Wishlist ({wishlistProducts.length})
        </h2>

        {wishlistProducts.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            No items saved yet. Tap the heart icon on any product in the catalogue!
          </p>
        ) : (
          <div className="space-y-3">
            {wishlistProducts.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectProduct(p.id)}>
                  <img src={p.image} alt={p.name} className="w-14 h-14 rounded-lg object-cover border border-slate-200" />
                  <div>
                    <p className="font-bold text-sm text-slate-900">{p.name}</p>
                    <p className="text-xs font-extrabold text-sky-700">${p.price}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => addToCart(p.id, 1, p.variants?.[0])}
                    className="p-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700"
                    title="Move to Cart"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      await toggleWishlist(p.id);
                      setWishlistProducts((prev) => prev.filter((item) => item.id !== p.id));
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline px-2"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
