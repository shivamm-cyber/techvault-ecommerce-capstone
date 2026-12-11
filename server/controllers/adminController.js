const { store } = require('../utils/storeAdapter');

exports.getAllOrders = async (_req, res, next) => {
  try {
    const orders = await store.getAllOrders();
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await store.updateOrderStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, message: `Order updated to '${status}'.`, order: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getStats = async (_req, res, next) => {
  try {
    const stats = await store.getAdminStats();
    res.json({ success: true, stats });
  } catch (err) {
    next(err);
  }
};
