import React, { useEffect, useState } from 'react';
import { Package, Truck, MapPin } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import OrderStepper from '../components/OrderStepper';

export default function OrdersPage() {
  const { user, showToast } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    if (!user) return;
    setLoading(true);
    api
      .getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const handleCancel = async (orderId) => {
    try {
      await api.cancelOrder(orderId);
      showToast(`Order ${orderId} cancelled.`, 'info');
      loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
        <p className="font-bold text-slate-800">Please sign in to view your orders.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-sky-600" />
            My Orders &amp; Live Tracking
          </h1>
          <p className="text-sm text-slate-500">Track order fulfilment from placement through final delivery.</p>
        </div>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-slate-200 animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
          No orders placed yet. Add items to your cart to complete a sandbox order!
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="font-mono font-bold text-slate-900 text-sm">{order.id}</span>
                  <span className="text-xs text-slate-400 ml-3">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-sky-600" />
                    {order.trackingNumber}
                  </span>
                  <span className="font-extrabold text-slate-900">${order.total}</span>
                </div>
              </div>

              <div className="py-3 space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-11 h-11 rounded-lg object-cover border border-slate-200" />
                      <div>
                        <p className="font-semibold text-slate-800">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.variant} &bull; Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-slate-700">${item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <OrderStepper status={order.orderStatus} />

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {order.shippingAddress?.addressLine}, {order.shippingAddress?.city} ({order.shippingAddress?.postalCode})
                  </span>
                </div>
                {['Placed', 'Confirmed'].includes(order.orderStatus) && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    className="text-rose-600 hover:text-rose-800 font-bold"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
