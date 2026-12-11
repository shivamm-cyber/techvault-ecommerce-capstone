const { dbState, saveFileStore } = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

function isMongo() {
  return dbState.mode === 'mongodb';
}

function cleanUser(u) {
  if (!u) return null;
  const obj = u.toObject ? u.toObject() : { ...u };
  return {
    id: obj.userId || obj.id,
    name: obj.name,
    email: obj.email,
    passwordHash: obj.passwordHash,
    role: obj.role,
    avatar: obj.avatar || '',
    addresses: obj.addresses || [],
    wishlist: obj.wishlist || [],
    createdAt: obj.createdAt
  };
}

function cleanProduct(p) {
  if (!p) return null;
  const obj = p.toObject ? p.toObject() : { ...p };
  return {
    id: obj.productId || obj.id,
    name: obj.name,
    category: obj.category,
    categoryId: obj.categoryId,
    price: Number(obj.price),
    originalPrice: Number(obj.originalPrice || obj.price),
    stock: Number(obj.stock),
    rating: Number(obj.rating || 4.5),
    reviewsCount: Number(obj.reviewsCount || 0),
    featured: Boolean(obj.featured),
    variants: Array.isArray(obj.variants) && obj.variants.length ? obj.variants : ['Standard Edition'],
    image: obj.image,
    description: obj.description,
    reviews: obj.reviews || []
  };
}

function cleanOrder(o) {
  if (!o) return null;
  const obj = o.toObject ? o.toObject() : { ...o };
  return {
    id: obj.orderId || obj.id,
    userId: obj.userId,
    userName: obj.userName,
    userEmail: obj.userEmail,
    items: obj.items || [],
    subtotal: Number(obj.subtotal),
    shipping: Number(obj.shipping || 0),
    tax: Number(obj.tax || 0),
    total: Number(obj.total),
    shippingAddress: obj.shippingAddress || {},
    paymentMethod: obj.paymentMethod,
    paymentStatus: obj.paymentStatus,
    orderStatus: obj.orderStatus,
    trackingNumber: obj.trackingNumber,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt
  };
}

const store = {
  async findUserByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) return null;
    if (isMongo()) {
      return cleanUser(await User.findOne({ email: normalized }));
    }
    return cleanUser(dbState.fileData.users.find((u) => u.email.toLowerCase() === normalized));
  },

  async findUserById(id) {
    if (!id) return null;
    if (isMongo()) {
      return cleanUser(await User.findOne({ userId: id }));
    }
    return cleanUser(dbState.fileData.users.find((u) => u.id === id));
  },

  async createUser({ name, email, passwordHash, role = 'customer' }) {
    const newUser = {
      id: `user-${Date.now()}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash,
      role: role === 'admin' ? 'admin' : 'customer',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString()
    };
    if (isMongo()) {
      const created = await User.create({ userId: newUser.id, ...newUser });
      return cleanUser(created);
    }
    dbState.fileData.users.push(newUser);
    saveFileStore();
    return cleanUser(newUser);
  },

  async updateUserPassword(email, passwordHash) {
    const normalized = String(email || '').trim().toLowerCase();
    if (isMongo()) {
      const updated = await User.findOneAndUpdate(
        { email: normalized },
        { passwordHash },
        { new: true }
      );
      return cleanUser(updated);
    }
    const user = dbState.fileData.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) return null;
    user.passwordHash = passwordHash;
    saveFileStore();
    return cleanUser(user);
  },

  async updateUserProfile(userId, updates) {
    if (isMongo()) {
      const allowed = {};
      if (updates.name) allowed.name = String(updates.name).trim();
      if (Array.isArray(updates.addresses)) allowed.addresses = updates.addresses;
      const updated = await User.findOneAndUpdate({ userId }, allowed, { new: true });
      return cleanUser(updated);
    }
    const user = dbState.fileData.users.find((u) => u.id === userId);
    if (!user) return null;
    if (updates.name) user.name = String(updates.name).trim();
    if (Array.isArray(updates.addresses)) user.addresses = updates.addresses;
    saveFileStore();
    return cleanUser(user);
  },

  async toggleWishlist(userId, productId) {
    if (isMongo()) {
      const user = await User.findOne({ userId });
      if (!user) return null;
      const idx = user.wishlist.indexOf(productId);
      if (idx === -1) user.wishlist.push(productId);
      else user.wishlist.splice(idx, 1);
      await user.save();
      return [...user.wishlist];
    }
    const user = dbState.fileData.users.find((u) => u.id === userId);
    if (!user) return null;
    if (!Array.isArray(user.wishlist)) user.wishlist = [];
    const idx = user.wishlist.indexOf(productId);
    if (idx === -1) user.wishlist.push(productId);
    else user.wishlist.splice(idx, 1);
    saveFileStore();
    return [...user.wishlist];
  },

  async getCategories() {
    if (isMongo()) {
      const cats = await Category.find().lean();
      return cats.map((c) => ({ id: c.categoryId, name: c.name, slug: c.slug, description: c.description || '' }));
    }
    return [...dbState.fileData.categories];
  },

  async getProducts(filters = {}) {
    let list;
    if (isMongo()) {
      list = (await Product.find().lean()).map(cleanProduct);
    } else {
      list = dbState.fileData.products.map(cleanProduct);
    }

    if (filters.category && filters.category !== 'all') {
      const catFilter = String(filters.category).toLowerCase();
      const cats = await this.getCategories();
      const catObj = cats.find((c) => c.slug.toLowerCase() === catFilter || c.name.toLowerCase() === catFilter || c.id === filters.category);
      list = list.filter(
        (p) => p.categoryId === (catObj ? catObj.id : filters.category) || p.category.toLowerCase() === catFilter
      );
    }

    if (filters.search) {
      const q = String(filters.search).toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      const min = Number(filters.minPrice);
      if (!Number.isNaN(min)) list = list.filter((p) => p.price >= min);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      const max = Number(filters.maxPrice);
      if (!Number.isNaN(max)) list = list.filter((p) => p.price <= max);
    }

    if (filters.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (filters.sort === 'rating') list.sort((a, b) => b.rating - a.rating);

    return list;
  },

  async getProductById(id) {
    if (isMongo()) {
      return cleanProduct(await Product.findOne({ productId: id }));
    }
    return cleanProduct(dbState.fileData.products.find((p) => p.id === id));
  },

  async createProduct(payload) {
    const cats = await this.getCategories();
    const matchedCat = cats.find((c) => c.id === payload.categoryId || c.name === payload.category);
    const prod = {
      id: `prod-${Date.now()}`,
      name: String(payload.name).trim(),
      category: matchedCat ? matchedCat.name : (payload.category || 'Developer Hardware'),
      categoryId: matchedCat ? matchedCat.id : (payload.categoryId || 'cat-1'),
      price: Number(payload.price),
      originalPrice: Number(payload.originalPrice || Math.round(Number(payload.price) * 1.15)),
      stock: Math.max(0, Number(payload.stock ?? 10)),
      rating: 4.8,
      reviewsCount: 0,
      featured: Boolean(payload.featured),
      variants: Array.isArray(payload.variants) && payload.variants.length ? payload.variants : ['Standard Edition'],
      image: payload.image || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
      description: String(payload.description || '').trim(),
      reviews: []
    };

    if (isMongo()) {
      const created = await Product.create({ productId: prod.id, ...prod });
      return cleanProduct(created);
    }
    dbState.fileData.products.push(prod);
    saveFileStore();
    return cleanProduct(prod);
  },

  async updateProduct(id, updates) {
    const cats = await this.getCategories();
    const matchedCat = updates.categoryId ? cats.find((c) => c.id === updates.categoryId) : null;
    if (isMongo()) {
      const patch = {};
      if (updates.name !== undefined) patch.name = String(updates.name).trim();
      if (updates.price !== undefined) patch.price = Number(updates.price);
      if (updates.originalPrice !== undefined) patch.originalPrice = Number(updates.originalPrice);
      if (updates.stock !== undefined) patch.stock = Math.max(0, Number(updates.stock));
      if (updates.description !== undefined) patch.description = String(updates.description).trim();
      if (updates.image !== undefined) patch.image = updates.image;
      if (matchedCat) {
        patch.categoryId = matchedCat.id;
        patch.category = matchedCat.name;
      }
      return cleanProduct(await Product.findOneAndUpdate({ productId: id }, patch, { new: true }));
    }
    const p = dbState.fileData.products.find((item) => item.id === id);
    if (!p) return null;
    if (updates.name !== undefined) p.name = String(updates.name).trim();
    if (updates.price !== undefined) p.price = Number(updates.price);
    if (updates.originalPrice !== undefined) p.originalPrice = Number(updates.originalPrice);
    if (updates.stock !== undefined) p.stock = Math.max(0, Number(updates.stock));
    if (updates.description !== undefined) p.description = String(updates.description).trim();
    if (updates.image !== undefined) p.image = updates.image;
    if (matchedCat) {
      p.categoryId = matchedCat.id;
      p.category = matchedCat.name;
    }
    saveFileStore();
    return cleanProduct(p);
  },

  async deleteProduct(id) {
    if (isMongo()) {
      const res = await Product.deleteOne({ productId: id });
      return res.deletedCount > 0;
    }
    const before = dbState.fileData.products.length;
    dbState.fileData.products = dbState.fileData.products.filter((p) => p.id !== id);
    const removed = dbState.fileData.products.length < before;
    if (removed) saveFileStore();
    return removed;
  },

  async addProductReview(productId, user, { rating, comment }) {
    const cleanRating = Math.min(5, Math.max(1, Number(rating)));
    const review = {
      id: `rev-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      rating: cleanRating,
      comment: String(comment).trim(),
      createdAt: new Date().toISOString()
    };

    if (isMongo()) {
      const doc = await Product.findOne({ productId });
      if (!doc) return null;
      doc.reviews.unshift(review);
      doc.reviewsCount = (doc.reviewsCount || 0) + 1;
      const sum = doc.reviews.reduce((s, r) => s + r.rating, 0);
      doc.rating = Number((sum / doc.reviews.length).toFixed(1));
      await doc.save();
      return cleanProduct(doc);
    }

    const p = dbState.fileData.products.find((item) => item.id === productId);
    if (!p) return null;
    if (!Array.isArray(p.reviews)) p.reviews = [];
    p.reviews.unshift(review);
    p.reviewsCount = (p.reviewsCount || 0) + 1;
    const sum = p.reviews.reduce((s, r) => s + r.rating, 0);
    p.rating = Number((sum / p.reviews.length).toFixed(1));
    saveFileStore();
    return cleanProduct(p);
  },

  async getCart(userId) {
    let rawItems = [];
    if (isMongo()) {
      const cart = await Cart.findOne({ userId }).lean();
      rawItems = cart ? cart.items : [];
    } else {
      rawItems = dbState.fileData.carts[userId] || [];
    }

    const allProducts = await this.getProducts();
    return rawItems
      .map((item) => {
        const product = allProducts.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: item.productId,
          variant: item.variant || product.variants[0] || 'Standard Edition',
          quantity: item.quantity,
          addedAt: item.addedAt,
          product
        };
      })
      .filter(Boolean);
  },

  async addToCart(userId, productId, quantity = 1, variant = null) {
    const product = await this.getProductById(productId);
    if (!product) throw new Error('Product not found.');
    const qty = Math.max(1, Number(quantity) || 1);
    const chosenVariant = variant || product.variants[0] || 'Standard Edition';

    if (isMongo()) {
      let cart = await Cart.findOne({ userId });
      if (!cart) cart = new Cart({ userId, items: [] });
      const existing = cart.items.find((i) => i.productId === productId && i.variant === chosenVariant);
      if (existing) {
        existing.quantity = Math.min(product.stock, existing.quantity + qty);
      } else {
        cart.items.push({ productId, variant: chosenVariant, quantity: Math.min(product.stock, qty), addedAt: new Date().toISOString() });
      }
      await cart.save();
      return this.getCart(userId);
    }

    if (!dbState.fileData.carts[userId]) dbState.fileData.carts[userId] = [];
    const items = dbState.fileData.carts[userId];
    const existing = items.find((i) => i.productId === productId && (i.variant || product.variants[0]) === chosenVariant);
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + qty);
    } else {
      items.push({ productId, variant: chosenVariant, quantity: Math.min(product.stock, qty), addedAt: new Date().toISOString() });
    }
    saveFileStore();
    return this.getCart(userId);
  },

  async updateCartQuantity(userId, productId, quantity) {
    const qty = Number(quantity);
    if (isMongo()) {
      const cart = await Cart.findOne({ userId });
      if (!cart) return [];
      if (qty <= 0) {
        cart.items = cart.items.filter((i) => i.productId !== productId);
      } else {
        const product = await this.getProductById(productId);
        const item = cart.items.find((i) => i.productId === productId);
        if (item && product) item.quantity = Math.min(product.stock, qty);
      }
      await cart.save();
      return this.getCart(userId);
    }

    const items = dbState.fileData.carts[userId] || [];
    if (qty <= 0) {
      dbState.fileData.carts[userId] = items.filter((i) => i.productId !== productId);
    } else {
      const product = await this.getProductById(productId);
      const item = items.find((i) => i.productId === productId);
      if (item && product) item.quantity = Math.min(product.stock, qty);
    }
    saveFileStore();
    return this.getCart(userId);
  },

  async removeFromCart(userId, productId) {
    if (isMongo()) {
      await Cart.findOneAndUpdate({ userId }, { $pull: { items: { productId } } });
      return this.getCart(userId);
    }
    const items = dbState.fileData.carts[userId] || [];
    dbState.fileData.carts[userId] = items.filter((i) => i.productId !== productId);
    saveFileStore();
    return this.getCart(userId);
  },

  async createOrder(user, { address, paymentMethod }) {
    const cartItems = await this.getCart(user.id);
    if (!cartItems.length) throw new Error('Your shopping cart is empty.');

    if (!address || !address.fullName || !address.addressLine || !address.city || !address.postalCode) {
      throw new Error('Complete shipping address (fullName, addressLine, city, postalCode) is required.');
    }

    let subtotal = 0;
    const orderItems = [];

    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        throw new Error(`Insufficient stock for "${item.product.name}". Available: ${item.product.stock}`);
      }
      subtotal += item.product.price * item.quantity;
      orderItems.push({
        productId: item.product.id,
        name: item.product.name,
        variant: item.variant,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.image
      });
    }

    // Deduct stock safely
    for (const item of orderItems) {
      if (isMongo()) {
        await Product.updateOne(
          { productId: item.productId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } }
        );
      } else {
        const prod = dbState.fileData.products.find((p) => p.id === item.productId);
        if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }

    const shipping = subtotal >= 150 ? 0 : 15;
    const tax = Math.round(subtotal * 0.12);
    const total = subtotal + shipping + tax;
    const orderId = `ORD-${Math.floor(10000 + Math.random() * 89999)}`;

    const orderPayload = {
      id: orderId,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      items: orderItems,
      subtotal,
      shipping,
      tax,
      total,
      shippingAddress: address,
      paymentMethod: paymentMethod || 'Sandbox Card Payment (Approved)',
      paymentStatus: 'Paid',
      orderStatus: 'Placed',
      trackingNumber: `TRK-${Math.floor(10000000 + Math.random() * 89999999)}-IN`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (isMongo()) {
      await Order.create({ orderId, ...orderPayload });
      await Cart.findOneAndUpdate({ userId: user.id }, { items: [] });
      return cleanOrder(orderPayload);
    }

    dbState.fileData.orders.unshift(orderPayload);
    dbState.fileData.carts[user.id] = [];
    saveFileStore();
    return cleanOrder(orderPayload);
  },

  async getOrdersByUser(userId) {
    if (isMongo()) {
      const list = await Order.find({ userId }).sort({ createdAt: -1 }).lean();
      return list.map(cleanOrder);
    }
    return dbState.fileData.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(cleanOrder);
  },

  async getOrderById(orderId) {
    if (isMongo()) {
      return cleanOrder(await Order.findOne({ orderId }));
    }
    return cleanOrder(dbState.fileData.orders.find((o) => o.id === orderId));
  },

  async getAllOrders() {
    if (isMongo()) {
      const list = await Order.find().sort({ createdAt: -1 }).lean();
      return list.map(cleanOrder);
    }
    return [...dbState.fileData.orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(cleanOrder);
  },

  async updateOrderStatus(orderId, status) {
    const valid = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!valid.includes(status)) throw new Error('Invalid order status.');
    if (isMongo()) {
      return cleanOrder(
        await Order.findOneAndUpdate({ orderId }, { orderStatus: status }, { new: true })
      );
    }
    const order = dbState.fileData.orders.find((o) => o.id === orderId);
    if (!order) return null;
    order.orderStatus = status;
    order.updatedAt = new Date().toISOString();
    saveFileStore();
    return cleanOrder(order);
  },

  async getAdminStats() {
    const products = await this.getProducts();
    const orders = await this.getAllOrders();
    const activeOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
    const totalUsers = isMongo() ? await User.countDocuments() : dbState.fileData.users.length;
    const lowStock = products.filter((p) => p.stock < 10).length;

    return {
      totalRevenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalUsers,
      lowStockCount: lowStock
    };
  }
};

module.exports = { store };
