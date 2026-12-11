import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  DollarSign,
  Package,
  Boxes,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboardPage() {
  const { user, showToast } = useAuth();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({
    name: '',
    categoryId: 'cat-1',
    price: '',
    stock: '15',
    description: ''
  });

  const loadAdminData = async () => {
    try {
      const [sRes, pRes, oRes, cRes] = await Promise.all([
        api.adminGetStats(),
        api.getProducts(),
        api.adminGetOrders(),
        api.getCategories()
      ]);
      setStats(sRes.stats);
      setProducts(pRes.products || []);
      setOrders(oRes.orders || []);
      setCategories(cRes.categories || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') loadAdminData();
  }, [user]);

  if (user?.role !== 'admin') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-10 text-center">
        <p className="font-extrabold text-rose-900 text-lg">403 Forbidden — Admin Role Required</p>
        <p className="text-sm text-rose-700 mt-1">Switch to the Admin Demo account in the top bar to manage inventory and orders.</p>
      </div>
    );
  }

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock)
      };
      if (editingId) {
        await api.adminUpdateProduct(editingId, payload);
        showToast('Product updated!');
      } else {
        await api.adminCreateProduct(payload);
        showToast('New product added to MongoDB/catalogue!');
      }
      setEditingId(null);
      setForm({ name: '', categoryId: 'cat-1', price: '', stock: '15', description: '' });
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    try {
      await api.adminDeleteProduct(confirmDelete.id);
      showToast(`Deleted "${confirmDelete.name}".`, 'info');
      setConfirmDelete(null);
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.adminUpdateOrderStatus(orderId, newStatus);
      showToast(`Order ${orderId} set to ${newStatus}`);
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-600" />
            Store Administration &amp; Analytics
          </h1>
          <p className="text-sm text-slate-500">Manage product catalogue, inventory stock, and live customer order fulfilment.</p>
        </div>
      </div>

      {/* KPI Metrics */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Store Revenue', val: `$${stats.totalRevenue}`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Total Orders', val: stats.totalOrders, icon: Package, color: 'text-sky-600 bg-sky-50' },
            { label: 'Active Products', val: stats.totalProducts, icon: Boxes, color: 'text-indigo-600 bg-indigo-50' },
            { label: 'Low Stock Alerts', val: stats.lowStockCount, icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' }
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${k.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">{k.label}</p>
                  <p className="text-xl font-extrabold text-slate-900">{k.val}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product + Inventory Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSaveProduct} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit">
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-sky-600" />
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h2>
          <input
            required
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              min="1"
              placeholder="Price ($)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              required
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Hardware specifications / description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold">
              {editingId ? 'Save Changes' : 'Create Product'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm({ name: '', categoryId: 'cat-1', price: '', stock: '15', description: '' });
                }}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
          <h2 className="font-extrabold text-slate-900 mb-3">Catalogue Inventory ({products.length})</h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 pr-3">Price</th>
                <th className="py-2 pr-3">Stock</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-800">{p.name}</td>
                  <td className="py-2.5 pr-3 font-mono">${p.price}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${p.stock < 10 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="py-2.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setEditingId(p.id);
                        setForm({
                          name: p.name,
                          categoryId: p.categoryId,
                          price: String(p.price),
                          stock: String(p.stock),
                          description: p.description
                        });
                      }}
                      className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(p)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Order Fulfilment Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
        <h2 className="font-extrabold text-slate-900 mb-3">Order Fulfilment Queue ({orders.length})</h2>
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-2 pr-3">Order ID</th>
              <th className="py-2 pr-3">Customer</th>
              <th className="py-2 pr-3">Total</th>
              <th className="py-2 pr-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-2.5 pr-3 font-mono font-bold text-slate-800">{o.id}</td>
                <td className="py-2.5 pr-3 text-slate-700">
                  {o.userName} <span className="text-xs text-slate-400">({o.userEmail})</span>
                </td>
                <td className="py-2.5 pr-3 font-bold">${o.total}</td>
                <td className="py-2.5 pr-3">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  >
                    {['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Destructive Action Confirmation Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-lg text-slate-900">Delete Product?</h3>
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently remove <strong>{confirmDelete.name}</strong> from inventory?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
