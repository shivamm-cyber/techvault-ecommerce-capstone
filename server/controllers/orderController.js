const { store } = require('../utils/storeAdapter');

exports.checkout = async (req, res, next) => {
  try {
    const order = await store.createOrder(req.user, req.body);
    res.status(201).json({ success: true, message: 'Order placed and confirmed!', order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await store.getOrdersByUser(req.user.id);
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    next(err);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: Not your order.' });
    }
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

exports.cancelMyOrder = async (req, res, next) => {
  try {
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden.' });
    }
    if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({ success: false, message: `Cannot cancel an order in '${order.orderStatus}' state.` });
    }
    const updated = await store.updateOrderStatus(order.id, 'Cancelled');
    res.json({ success: true, message: 'Order cancelled.', order: updated });
  } catch (err) {
    next(err);
  }
};
