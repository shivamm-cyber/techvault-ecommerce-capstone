/**
 * =============================================================================
 * FULL-STACK CAPSTONE: E-COMMERCE PLATFORM (TECHVAULT)
 * Student Name: SHIVAM | Roll Number: 2501660042
 * Institution: School of Engineering & Technology, K.R. Mangalam University
 * =============================================================================
 * Module: server/db.js
 * Persistent Document Database Layer with Seed Data & Relational Queries
 * =============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_FILE = path.join(__dirname, 'data', 'ecommerce_db.json');

// Helper to hash passwords with salt
function hashPassword(password, salt = 'techvault_secure_salt_2026') {
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}

// Initial Database Seed State
function getInitialSeedData() {
  return {
    categories: [
      { id: 'cat-1', name: 'Developer Hardware', slug: 'hardware', icon: 'fa-laptop-code', count: 3 },
      { id: 'cat-2', name: 'Cybersecurity & Audit', slug: 'security', icon: 'fa-shield-halved', count: 3 },
      { id: 'cat-3', name: 'IoT & Smart Embedded', slug: 'iot', icon: 'fa-microchip', count: 3 },
      { id: 'cat-4', name: 'Developer Accessories', slug: 'accessories', icon: 'fa-keyboard', count: 3 }
    ],
    users: [
      {
        id: 'user-admin-01',
        name: 'SHIVAM (Admin)',
        email: 'admin@techvault.io',
        passwordHash: hashPassword('admin123'),
        role: 'admin',
        createdAt: '2026-11-01T08:00:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 'user-cust-01',
        name: 'Shivam Student',
        email: 'shivam@techvault.io',
        passwordHash: hashPassword('customer123'),
        role: 'customer',
        createdAt: '2026-11-05T10:15:00.000Z',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      }
    ],
    products: [
      {
        id: 'prod-01',
        name: 'HyperDrive RISC-V DevStation Pro',
        category: 'Developer Hardware',
        categoryId: 'cat-1',
        price: 799,
        originalPrice: 899,
        stock: 14,
        rating: 4.9,
        reviewsCount: 38,
        featured: true,
        image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80',
        description: 'Next-generation open architecture octacore RISC-V workstation equipped with 32GB LPDDR5 RAM and dual PCIe Gen4 slots for high-performance systems development.'
      },
      {
        id: 'prod-02',
        name: 'QuantumKey Hardware Security Token 5Ci',
        category: 'Cybersecurity & Audit',
        categoryId: 'cat-2',
        price: 85,
        originalPrice: 110,
        stock: 45,
        rating: 4.8,
        reviewsCount: 112,
        featured: true,
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        description: 'FIPS 140-2 Level 3 certified multi-protocol security key supporting FIDO2, WebAuthn, and PIV smart card authentication via dual USB-C and Lightning.'
      },
      {
        id: 'prod-03',
        name: 'ESP32-S3 Marauder RF Penetration Toolkit',
        category: 'Cybersecurity & Audit',
        categoryId: 'cat-2',
        price: 149,
        originalPrice: 180,
        stock: 8,
        rating: 5.0,
        reviewsCount: 64,
        featured: true,
        image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80',
        description: 'Portable dual-band 2.4GHz/5GHz packet analysis, Bluetooth low-energy scanner, and deauthentication analysis platform with integrated IPS touchscreen.'
      },
      {
        id: 'prod-04',
        name: 'TactileCode 75% Custom Mechanical Keyboard',
        category: 'Developer Accessories',
        categoryId: 'cat-4',
        price: 189,
        originalPrice: 220,
        stock: 22,
        rating: 4.7,
        reviewsCount: 95,
        featured: false,
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
        description: 'Hot-swappable gasket-mounted mechanical keyboard featuring pre-lubed Gateron Oil King linear switches, PBT dye-sub keycaps, and customizable QMK/VIA firmware.'
      },
      {
        id: 'prod-05',
        name: 'EdgeAI Neural Compute Stick (16 TOPS)',
        category: 'IoT & Smart Embedded',
        categoryId: 'cat-3',
        price: 129,
        originalPrice: 159,
        stock: 19,
        rating: 4.6,
        reviewsCount: 29,
        featured: false,
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
        description: 'Plug-and-play USB 3.2 edge inference accelerator delivering real-time deep learning computer vision and tensor operations with minimal 3.5W power draw.'
      },
      {
        id: 'prod-06',
        name: 'OLED Ambient Logic Analyzer (16 Channel)',
        category: 'Developer Hardware',
        categoryId: 'cat-1',
        price: 249,
        originalPrice: 289,
        stock: 11,
        rating: 4.9,
        reviewsCount: 42,
        featured: false,
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
        description: 'High-speed 500MHz digital logic analyzer with protocol decoders for I2C, SPI, UART, CAN, and USB 2.0 with aluminum CNC enclosure.'
      },
      {
        id: 'prod-07',
        name: 'UltraWide Ergonomic Monitor Arm Single-Pole',
        category: 'Developer Accessories',
        categoryId: 'cat-4',
        price: 99,
        originalPrice: 129,
        stock: 30,
        rating: 4.8,
        reviewsCount: 88,
        featured: false,
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80',
        description: 'Heavy-duty gas-spring desk mount supporting curved monitors up to 49 inches and 20kg with integrated cable management and 360-degree rotation.'
      },
      {
        id: 'prod-08',
        name: 'LoRaWAN Long-Range Gateway Hub v2',
        category: 'IoT & Smart Embedded',
        categoryId: 'cat-3',
        price: 219,
        originalPrice: 260,
        stock: 15,
        rating: 4.7,
        reviewsCount: 24,
        featured: false,
        image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80',
        description: 'Outdoor IP67 weatherproof multi-channel LoRaWAN receiver supporting 15km line-of-sight wireless telemetry with PoE gigabit backhaul.'
      }
    ],
    carts: {
      'user-cust-01': [
        { productId: 'prod-02', quantity: 1, addedAt: '2026-11-28T14:30:00.000Z' }
      ]
    },
    orders: [
      {
        id: 'ORD-88201',
        userId: 'user-cust-01',
        userName: 'Shivam Student',
        userEmail: 'shivam@techvault.io',
        items: [
          {
            productId: 'prod-03',
            name: 'ESP32-S3 Marauder RF Penetration Toolkit',
            price: 149,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80'
          }
        ],
        subtotal: 149,
        shipping: 0,
        tax: 18,
        total: 167,
        shippingAddress: {
          fullName: 'Shivam Student',
          phone: '+91 98765 43210',
          addressLine: 'Hostel Block C, Room 304, K.R. Mangalam University',
          city: 'Sohna, Gurugram',
          state: 'Haryana',
          postalCode: '122103'
        },
        paymentMethod: 'Mock Sandbox Card (Approved)',
        paymentStatus: 'Paid',
        orderStatus: 'Shipped', // Placed, Confirmed, Shipped, Delivered
        trackingNumber: 'TRK-98421042-IN',
        createdAt: '2026-11-26T12:00:00.000Z',
        updatedAt: '2026-11-28T09:30:00.000Z'
      }
    ]
  };
}

class Database {
  constructor() {
    this.init();
  }

  init() {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      this.data = getInitialSeedData();
      this.save();
      console.log('[DB] Initialized fresh database with seed data at:', DB_FILE);
    } else {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        console.log('[DB] Loaded existing database records from disk.');
      } catch (err) {
        console.error('[DB] Failed reading db.json, recreating defaults:', err);
        this.data = getInitialSeedData();
        this.save();
      }
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DB Error] Failed saving database file:', err);
    }
  }

  // --- Users ---
  findUserByEmail(email) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  createUser(userData) {
    const newUser = {
      id: 'user-' + Date.now(),
      name: userData.name,
      email: userData.email.toLowerCase(),
      passwordHash: hashPassword(userData.password),
      role: userData.role || 'customer',
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // --- Products ---
  getProducts(filters = {}) {
    let result = [...this.data.products];
    if (filters.category && filters.category !== 'all') {
      result = result.filter(p => p.category.toLowerCase() === filters.category.toLowerCase() || p.categoryId === filters.category);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (filters.sort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (filters.sort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (filters.sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }
    return result;
  }

  getProductById(id) {
    return this.data.products.find(p => p.id === id);
  }

  createProduct(data) {
    const newProduct = {
      id: 'prod-' + Date.now(),
      name: data.name,
      category: data.category || 'Developer Hardware',
      categoryId: data.categoryId || 'cat-1',
      price: Number(data.price),
      originalPrice: Number(data.originalPrice || data.price * 1.15),
      stock: Number(data.stock || 10),
      rating: 5.0,
      reviewsCount: 0,
      featured: Boolean(data.featured),
      image: data.image || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80',
      description: data.description || 'High quality developer engineering equipment.'
    };
    this.data.products.unshift(newProduct);
    this.save();
    return newProduct;
  }

  updateProduct(id, data) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    this.data.products[idx] = { ...this.data.products[idx], ...data, id };
    this.save();
    return this.data.products[idx];
  }

  deleteProduct(id) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return false;
    this.data.products.splice(idx, 1);
    this.save();
    return true;
  }

  // --- Cart ---
  getCart(userId) {
    const cartItems = this.data.carts[userId] || [];
    return cartItems.map(item => {
      const prod = this.getProductById(item.productId);
      return {
        productId: item.productId,
        quantity: item.quantity,
        product: prod || null
      };
    }).filter(i => i.product !== null);
  }

  addToCart(userId, productId, quantity = 1) {
    if (!this.data.carts[userId]) {
      this.data.carts[userId] = [];
    }
    const existing = this.data.carts[userId].find(i => i.productId === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.data.carts[userId].push({ productId, quantity, addedAt: new Date().toISOString() });
    }
    this.save();
    return this.getCart(userId);
  }

  updateCart(userId, productId, quantity) {
    if (!this.data.carts[userId]) return [];
    if (quantity <= 0) {
      return this.removeFromCart(userId, productId);
    }
    const item = this.data.carts[userId].find(i => i.productId === productId);
    if (item) {
      item.quantity = quantity;
      this.save();
    }
    return this.getCart(userId);
  }

  removeFromCart(userId, productId) {
    if (!this.data.carts[userId]) return [];
    this.data.carts[userId] = this.data.carts[userId].filter(i => i.productId !== productId);
    this.save();
    return this.getCart(userId);
  }

  clearCart(userId) {
    this.data.carts[userId] = [];
    this.save();
  }

  // --- Orders ---
  createOrder(userId, orderPayload) {
    const user = this.findUserById(userId);
    const cart = this.getCart(userId);
    if (cart.length === 0) {
      throw new Error('Shopping cart is empty.');
    }

    // Verify stock and calculate totals
    let subtotal = 0;
    const itemsSnapshot = [];
    for (const item of cart) {
      const prod = item.product;
      if (prod.stock < item.quantity) {
        throw new Error(`Insufficient stock for product: ${prod.name}`);
      }
      // Decrement inventory stock
      prod.stock -= item.quantity;
      const itemCost = prod.price * item.quantity;
      subtotal += itemCost;
      itemsSnapshot.push({
        productId: prod.id,
        name: prod.name,
        price: prod.price,
        quantity: item.quantity,
        image: prod.image
      });
    }

    const tax = Math.round(subtotal * 0.12);
    const shipping = subtotal > 300 ? 0 : 25;
    const total = subtotal + tax + shipping;

    const newOrder = {
      id: 'ORD-' + Math.floor(10000 + Math.random() * 90000),
      userId,
      userName: user ? user.name : 'Valued Customer',
      userEmail: user ? user.email : '',
      items: itemsSnapshot,
      subtotal,
      shipping,
      tax,
      total,
      shippingAddress: orderPayload.address || {
        fullName: user ? user.name : 'Customer',
        phone: '+91 99999 00000',
        addressLine: 'Campus Delivery, Student Hub',
        city: 'Gurugram',
        state: 'Haryana',
        postalCode: '122001'
      },
      paymentMethod: orderPayload.paymentMethod || 'Simulated Test Card (Approved)',
      paymentStatus: 'Paid',
      orderStatus: 'Placed', // Placed -> Confirmed -> Shipped -> Delivered
      trackingNumber: 'TRK-' + Date.now().toString().slice(-8),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.data.orders.unshift(newOrder);
    this.clearCart(userId);
    this.save();
    return newOrder;
  }

  getOrdersByUser(userId) {
    return this.data.orders.filter(o => o.userId === userId);
  }

  getAllOrders() {
    return this.data.orders;
  }

  getOrderById(id) {
    return this.data.orders.find(o => o.id === id);
  }

  updateOrderStatus(orderId, newStatus) {
    const order = this.getOrderById(orderId);
    if (!order) return null;
    order.orderStatus = newStatus;
    order.updatedAt = new Date().toISOString();
    this.save();
    return order;
  }

  getAdminStats() {
    const totalSales = this.data.orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = this.data.orders.length;
    const totalCustomers = this.data.users.filter(u => u.role === 'customer').length;
    const totalProducts = this.data.products.length;
    return {
      totalSales,
      totalOrders,
      totalCustomers,
      totalProducts,
      recentOrders: this.data.orders.slice(0, 5)
    };
  }
}

const db = new Database();

module.exports = {
  db,
  hashPassword
};
