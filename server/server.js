/**
 * =============================================================================
 * FULL-STACK CAPSTONE: E-COMMERCE PLATFORM (TECHVAULT)
 * Student Name: SHIVAM | Roll Number: 2501660042
 * Institution: School of Engineering & Technology, K.R. Mangalam University
 * =============================================================================
 * Module: server/server.js
 * Main REST API Application Server & Static Frontend Host (Node.js)
 * =============================================================================
 */

const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs');
const { db, hashPassword } = require('./db');
const { signToken, authenticate, authorizeRole } = require('./auth');

const PORT = process.env.PORT || 5000;
const CLIENT_DIR = path.join(__dirname, '..', 'client');

// Helper to send JSON responses
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

// Helper to parse JSON body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', err => reject(err));
  });
}

// Helper to extract authenticated user from request header
function getUserFromReq(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  const token = parts.length === 2 ? parts[1] : parts[0];
  const { verifyTokenString } = require('./auth');
  const decoded = verifyTokenString(token);
  if (!decoded) return null;
  return db.findUserById(decoded.id);
}

// MIME types for client static assets
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  // Handle CORS Pre-flight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // =========================================================================
  // API ROUTING
  // =========================================================================

  // --- Health Check ---
  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, {
      status: 'online',
      project: 'TechVault E-Commerce Platform',
      student: 'SHIVAM (2501660042)',
      institution: 'K.R. Mangalam University',
      timestamp: new Date().toISOString()
    });
  }

  // --- Auth: Register ---
  if (pathname === '/api/auth/register' && method === 'POST') {
    try {
      const body = await parseBody(req);
      if (!body.name || !body.email || !body.password) {
        return sendJson(res, 400, { success: false, message: 'Name, email, and password are required.' });
      }
      const existing = db.findUserByEmail(body.email);
      if (existing) {
        return sendJson(res, 409, { success: false, message: 'An account with this email already exists.' });
      }
      const newUser = db.createUser({
        name: body.name,
        email: body.email,
        password: body.password,
        role: body.role || 'customer'
      });
      const token = signToken({ id: newUser.id, role: newUser.role, email: newUser.email });
      return sendJson(res, 201, {
        success: true,
        message: 'Account registered successfully.',
        token,
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, avatar: newUser.avatar }
      });
    } catch (e) {
      return sendJson(res, 500, { success: false, message: e.message });
    }
  }

  // --- Auth: Login ---
  if (pathname === '/api/auth/login' && method === 'POST') {
    try {
      const body = await parseBody(req);
      if (!body.email || !body.password) {
        return sendJson(res, 400, { success: false, message: 'Please provide both email and password.' });
      }
      const user = db.findUserByEmail(body.email);
      if (!user) {
        return sendJson(res, 401, { success: false, message: 'Invalid credentials. User not found.' });
      }
      const hashed = hashPassword(body.password);
      if (user.passwordHash !== hashed) {
        return sendJson(res, 401, { success: false, message: 'Invalid email or password.' });
      }
      const token = signToken({ id: user.id, role: user.role, email: user.email });
      return sendJson(res, 200, {
        success: true,
        message: 'Login successful.',
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
      });
    } catch (e) {
      return sendJson(res, 500, { success: false, message: e.message });
    }
  }

  // --- Auth: Current User ---
  if (pathname === '/api/auth/me' && method === 'GET') {
    const user = getUserFromReq(req);
    if (!user) {
      return sendJson(res, 401, { success: false, message: 'Unauthorized session.' });
    }
    return sendJson(res, 200, {
      success: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
    });
  }

  // --- Categories ---
  if (pathname === '/api/categories' && method === 'GET') {
    return sendJson(res, 200, { success: true, categories: db.data.categories });
  }

  // --- Products: List ---
  if (pathname === '/api/products' && method === 'GET') {
    const products = db.getProducts({
      category: parsedUrl.query.category,
      search: parsedUrl.query.search,
      sort: parsedUrl.query.sort
    });
    return sendJson(res, 200, { success: true, count: products.length, products });
  }

  // --- Products: Single Detail ---
  if (pathname.startsWith('/api/products/') && method === 'GET') {
    const id = pathname.replace('/api/products/', '');
    const product = db.getProductById(id);
    if (!product) {
      return sendJson(res, 404, { success: false, message: 'Product not found.' });
    }
    return sendJson(res, 200, { success: true, product });
  }

  // --- Products: Create (Admin Only) ---
  if (pathname === '/api/products' && method === 'POST') {
    const user = getUserFromReq(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { success: false, message: 'Forbidden: Admin access required.' });
    }
    try {
      const body = await parseBody(req);
      if (!body.name || !body.price) {
        return sendJson(res, 400, { success: false, message: 'Product name and price are required.' });
      }
      const prod = db.createProduct(body);
      return sendJson(res, 201, { success: true, message: 'Product created successfully.', product: prod });
    } catch (e) {
      return sendJson(res, 500, { success: false, message: e.message });
    }
  }

  // --- Products: Update (Admin Only) ---
  if (pathname.startsWith('/api/products/') && method === 'PUT') {
    const user = getUserFromReq(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { success: false, message: 'Forbidden: Admin access required.' });
    }
    try {
      const id = pathname.replace('/api/products/', '');
      const body = await parseBody(req);
      const updated = db.updateProduct(id, body);
      if (!updated) {
        return sendJson(res, 404, { success: false, message: 'Product not found.' });
      }
      return sendJson(res, 200, { success: true, message: 'Product updated successfully.', product: updated });
    } catch (e) {
      return sendJson(res, 500, { success: false, message: e.message });
    }
  }

  // --- Products: Delete (Admin Only) ---
  if (pathname.startsWith('/api/products/') && method === 'DELETE') {
    const user = getUserFromReq(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { success: false, message: 'Forbidden: Admin access required.' });
    }
    const id = pathname.replace('/api/products/', '');
    const ok = db.deleteProduct(id);
    if (!ok) {
      return sendJson(res, 404, { success: false, message: 'Product not found.' });
    }
    return sendJson(res, 200, { success: true, message: 'Product deleted from inventory.' });
  }

  // --- Cart: Get User Cart ---
  if (pathname === '/api/cart' && method === 'GET') {
    const user = getUserFromReq(req);
    if (!user) {
      return sendJson(res, 401, { success: false, message: 'Authentication required to access cart.' });
    }
    const items = db.getCart(user.id);
    const subtotal = items.reduce((sum, i) => sum + (i.product ? i.product.price * i.quantity : 0), 0);
    return sendJson(res, 200, { success: true, items, subtotal });
  }

  // --- Cart: Add Item ---
  if (pathname === '/api/cart/add' && method === 'POST') {
    const user = getUserFromReq(req);
    if (!user) {
      return sendJson(res, 401, { success: false, message: 'Please log in to add items to your cart.' });
    }
    try {
      const body = await parseBody(req);
      const prod = db.getProductById(body.productId);
      if (!prod) {
        return sendJson(res, 404, { success: false, message: 'Product does not exist.' });
      }
      if (prod.stock <= 0) {
        return sendJson(res, 400, { success: false, message: 'Product is currently out of stock.' });
      }
      const updated = db.addToCart(user.id, body.productId, body.quantity || 1);
      return sendJson(res, 200, { success: true, message: 'Item added to cart.', cart: updated });
    } catch (e) {
      return sendJson(res, 500, { success: false, message: e.message });
    }
  }

  // --- Cart: Update Quantity ---
  if (pathname === '/api/cart/update' && method === 'PUT') {
    const user = getUserFromReq(req);
    if (!user) return sendJson(res, 401, { success: false, message: 'Unauthorized.' });
    try {
      const body = await parseBody(req);
      const updated = db.updateCart(user.id, body.productId, Number(body.quantity));
      return sendJson(res, 200, { success: true, cart: updated });
    } catch (e) {
      return sendJson(res, 500, { success: false, message: e.message });
    }
  }

  // --- Cart: Remove Item ---
  if (pathname.startsWith('/api/cart/remove/') && method === 'DELETE') {
    const user = getUserFromReq(req);
    if (!user) return sendJson(res, 401, { success: false, message: 'Unauthorized.' });
    const pId = pathname.replace('/api/cart/remove/', '');
    const updated = db.removeFromCart(user.id, pId);
    return sendJson(res, 200, { success: true, message: 'Item removed from cart.', cart: updated });
  }

  // --- Checkout & Place Order ---
  if (pathname === '/api/orders/checkout' && method === 'POST') {
    const user = getUserFromReq(req);
    if (!user) {
      return sendJson(res, 401, { success: false, message: 'Please log in to complete checkout.' });
    }
    try {
      const body = await parseBody(req);
      const order = db.createOrder(user.id, body);
      return sendJson(res, 201, {
        success: true,
        message: 'Order placed and confirmed successfully!',
        order
      });
    } catch (e) {
      return sendJson(res, 400, { success: false, message: e.message });
    }
  }

  // --- Orders: My Orders ---
  if (pathname === '/api/orders/my-orders' && method === 'GET') {
    const user = getUserFromReq(req);
    if (!user) return sendJson(res, 401, { success: false, message: 'Unauthorized.' });
    const orders = db.getOrdersByUser(user.id);
    return sendJson(res, 200, { success: true, count: orders.length, orders });
  }

  // --- Orders: Single Order Detail ---
  if (pathname.startsWith('/api/orders/') && method === 'GET') {
    const user = getUserFromReq(req);
    if (!user) return sendJson(res, 401, { success: false, message: 'Unauthorized.' });
    const orderId = pathname.replace('/api/orders/', '');
    const order = db.getOrderById(orderId);
    if (!order) return sendJson(res, 404, { success: false, message: 'Order not found.' });
    if (user.role !== 'admin' && order.userId !== user.id) {
      return sendJson(res, 403, { success: false, message: 'Forbidden.' });
    }
    return sendJson(res, 200, { success: true, order });
  }

  // --- Admin: All Orders ---
  if (pathname === '/api/admin/orders' && method === 'GET') {
    const user = getUserFromReq(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { success: false, message: 'Forbidden: Admin privilege required.' });
    }
    const orders = db.getAllOrders();
    return sendJson(res, 200, { success: true, count: orders.length, orders });
  }

  // --- Admin: Update Order Status ---
  if (pathname.startsWith('/api/admin/orders/') && pathname.endsWith('/status') && method === 'PUT') {
    const user = getUserFromReq(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { success: false, message: 'Forbidden: Admin privilege required.' });
    }
    try {
      const orderId = pathname.replace('/api/admin/orders/', '').replace('/status', '');
      const body = await parseBody(req);
      const updated = db.updateOrderStatus(orderId, body.status);
      if (!updated) return sendJson(res, 404, { success: false, message: 'Order not found.' });
      return sendJson(res, 200, { success: true, message: `Order status updated to '${body.status}'.`, order: updated });
    } catch (e) {
      return sendJson(res, 500, { success: false, message: e.message });
    }
  }

  // --- Admin: Analytics & Stats ---
  if (pathname === '/api/admin/stats' && method === 'GET') {
    const user = getUserFromReq(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { success: false, message: 'Forbidden: Admin privilege required.' });
    }
    const stats = db.getAdminStats();
    return sendJson(res, 200, { success: true, stats });
  }

  // =========================================================================
  // STATIC FRONTEND SERVING
  // =========================================================================
  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') {
    safePath = '/index.html';
  }

  const filePath = path.join(CLIENT_DIR, safePath);
  const ext = path.extname(filePath).toLowerCase();

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for Single-Page Application routing
      const indexFallback = path.join(CLIENT_DIR, 'index.html');
      fs.readFile(indexFallback, (err2, content) => {
        if (err2) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          return res.end('404 Not Found');
        }
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content);
      });
      return;
    }

    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`=============================================================================`);
  console.log(`  TECHVAULT E-COMMERCE PLATFORM - FULL-STACK CAPSTONE SERVER`);
  console.log(`  Student: SHIVAM (Roll No: 2501660042) | K.R. Mangalam University`);
  console.log(`=============================================================================`);
  console.log(`  [+] Server active at: http://localhost:${PORT}`);
  console.log(`  [+] API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`  [+] Client UI Hosted: http://localhost:${PORT}/`);
  console.log(`=============================================================================`);
});

module.exports = server;
