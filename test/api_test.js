/**
 * TechVault MERN Full-Stack Automated Integration Test Suite
 * Student: SHIVAM (Roll No: 2501660042)
 */

const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { startServer } = require('../server/server');

const TEST_PORT = 5055;
const DB_PATH = path.join(__dirname, '..', 'server', 'data', 'ecommerce_db.json');

function req(method, urlPath, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const r = http.request({ hostname: '127.0.0.1', port: TEST_PORT, path: urlPath, method, headers }, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch {
          resolve({ status: res.statusCode, raw });
        }
      });
    });
    r.on('error', reject);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
}

async function runTests() {
  const dbSnapshot = fs.existsSync(DB_PATH) ? fs.readFileSync(DB_PATH, 'utf-8') : null;
  const server = await startServer(TEST_PORT);
  const trace = [];
  const log = (line) => {
    console.log(line);
    trace.push(line);
  };

  try {
    const spa = await req('GET', '/');
    assert.strictEqual(spa.status, 200);
    assert.ok(String(spa.raw || '').includes('<div id="root">'));
    log('[TEST 1] GET / -> 200 (Built React SPA index.html served cleanly) [PASS]');

    const health = await req('GET', '/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.body.status, 'online');
    log(`[TEST 2] GET /api/health -> 200 (${health.body.stack}, mode=${health.body.databaseMode}) [PASS]`);

    const prods = await req('GET', '/api/products?sort=price_asc');
    assert.strictEqual(prods.status, 200);
    assert.ok(prods.body.count >= 8);
    log(`[TEST 3] GET /api/products -> 200 (${prods.body.count} products) [PASS]`);

    const badLogin = await req('POST', '/api/auth/login', { email: 'shivam@techvault.io', password: 'wrong' });
    assert.strictEqual(badLogin.status, 401);
    log('[TEST 4] POST /api/auth/login invalid password -> 401 rejected [PASS]');

    const custLogin = await req('POST', '/api/auth/login', { email: 'shivam@techvault.io', password: 'customer123' });
    assert.strictEqual(custLogin.status, 200);
    const custToken = custLogin.body.token;
    log(`[TEST 5] Customer bcrypt + JWT login -> 200 (${custLogin.body.user.email}) [PASS]`);

    const blockedAdmin = await req('GET', '/api/admin/stats', null, custToken);
    assert.strictEqual(blockedAdmin.status, 403);
    log('[TEST 6] RBAC guard customer calling /api/admin/stats -> 403 Forbidden [PASS]');

    const adminLogin = await req('POST', '/api/auth/login', { email: 'admin@techvault.io', password: 'admin123' });
    assert.strictEqual(adminLogin.status, 200);
    const adminToken = adminLogin.body.token;
    log(`[TEST 7] Admin login -> 200 (${adminLogin.body.user.role}) [PASS]`);

    const cartAdd = await req('POST', '/api/cart/add', { productId: 'prod-01', quantity: 1 }, custToken);
    assert.strictEqual(cartAdd.status, 200);
    assert.ok(cartAdd.body.cart.length >= 1);
    log(`[TEST 8] POST /api/cart/add -> 200 (cart items=${cartAdd.body.cart.length}) [PASS]`);

    const checkout = await req('POST', '/api/orders/checkout', {
      address: {
        fullName: 'Shivam Student',
        phone: '+91 98765 43210',
        addressLine: 'SOET Block C, KRMU',
        city: 'Gurugram',
        postalCode: '122103'
      },
      paymentMethod: 'Mock Sandbox Card (Visa **** 4242)'
    }, custToken);
    assert.strictEqual(checkout.status, 201);
    const orderId = checkout.body.order.id;
    log(`[TEST 9] POST /api/orders/checkout -> 201 (Order ${orderId}, $${checkout.body.order.total}) [PASS]`);

    const statusUpd = await req('PUT', `/api/admin/orders/${orderId}/status`, { status: 'Confirmed' }, adminToken);
    assert.strictEqual(statusUpd.status, 200);
    assert.strictEqual(statusUpd.body.order.orderStatus, 'Confirmed');
    log(`[TEST 10] PUT /api/admin/orders/${orderId}/status -> Confirmed [PASS]`);

    const createdProd = await req('POST', '/api/products', {
      name: 'Test Probe Unit',
      categoryId: 'cat-1',
      price: 55,
      stock: 5,
      description: 'Automated test hardware unit'
    }, adminToken);
    assert.strictEqual(createdProd.status, 201);
    const deletedProd = await req('DELETE', `/api/products/${createdProd.body.product.id}`, null, adminToken);
    assert.strictEqual(deletedProd.status, 200);
    log('[TEST 11] Admin Product Create & Delete lifecycle -> 201 / 200 [PASS]');

    const missingApi = await req('GET', '/api/nonexistent');
    assert.strictEqual(missingApi.status, 404);
    log('[TEST 12] GET /api/nonexistent -> 404 JSON error [PASS]');

    fs.writeFileSync(path.join(__dirname, '..', 'test_execution_trace.txt'), trace.join('\n') + '\n', 'utf-8');
    console.log('\nALL 12/12 MERN INTEGRATION TESTS PASSED!');
  } finally {
    server.close();
    if (dbSnapshot !== null) {
      fs.writeFileSync(DB_PATH, dbSnapshot, 'utf-8');
    } else if (fs.existsSync(DB_PATH)) {
      fs.unlinkSync(DB_PATH);
    }
  }
}

runTests().catch((err) => {
  console.error('[TEST FAILURE]', err);
  process.exit(1);
});
