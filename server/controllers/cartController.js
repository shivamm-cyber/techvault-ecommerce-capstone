const { store } = require('../utils/storeAdapter');

exports.getCart = async (req, res, next) => {
  try {
    const cart = await store.getCart(req.user.id);
    res.json({ success: true, cart });
  } catch (err) {
    next(err);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity, variant } = req.body;
    if (!productId) return res.status(400).json({ success: false, message: 'productId is required.' });
    const cart = await store.addToCart(req.user.id, productId, quantity || 1, variant);
    res.json({ success: true, message: 'Added to cart.', cart });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.updateCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'productId and quantity are required.' });
    }
    const cart = await store.updateCartQuantity(req.user.id, productId, quantity);
    res.json({ success: true, cart });
  } catch (err) {
    next(err);
  }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    const cart = await store.removeFromCart(req.user.id, req.params.id);
    res.json({ success: true, message: 'Item removed from cart.', cart });
  } catch (err) {
    next(err);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const products = await store.getProducts();
    const ids = req.user.wishlist || [];
    const items = products.filter((p) => ids.includes(p.id));
    res.json({ success: true, wishlist: ids, products: items });
  } catch (err) {
    next(err);
  }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ success: false, message: 'productId required.' });
    const wishlist = await store.toggleWishlist(req.user.id, productId);
    res.json({ success: true, wishlist });
  } catch (err) {
    next(err);
  }
};
