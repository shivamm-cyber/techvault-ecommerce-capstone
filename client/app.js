/**
 * =============================================================================
 * FULL-STACK CAPSTONE: E-COMMERCE PLATFORM (TECHVAULT)
 * Student Name: SHIVAM | Roll Number: 2501660042
 * Institution: School of Engineering & Technology, K.R. Mangalam University
 * =============================================================================
 * Module: client/app.js
 * Reactive Client-side State Manager, API Service & UI Controller
 * =============================================================================
 */

const API_BASE = window.location.origin;

// Application State
const state = {
  products: [],
  categories: [],
  activeCategory: 'all',
  searchQuery: '',
  sortOrder: 'featured',
  cart: [],
  cartSubtotal: 0,
  user: null,
  token: localStorage.getItem('techvault_token') || null,
  wishlist: new Set(),
  authMode: 'login' // 'login' or 'register'
};

// =============================================================================
// INITIALIZATION
// =============================================================================
document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  await loadCategories();
  await loadProducts();
  if (state.user) {
    await loadCart();
  }
});

// Toast notification helper
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  const isErr = type === 'error';
  toast.className = `p-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 transform transition-all duration-300 pointer-events-auto ${
    isErr ? 'bg-rose-600 text-white' : 'bg-slate-900 text-white border border-slate-700'
  }`;
  toast.innerHTML = `
    <i class="fa-solid ${isErr ? 'fa-circle-xmark' : 'fa-circle-check text-sky-400'}"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// =============================================================================
// AUTHENTICATION & SESSION
// =============================================================================
async function checkAuthSession() {
  if (!state.token) {
    renderAuthUI();
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      state.user = data.user;
    } else {
      logout(false);
    }
  } catch (err) {
    console.error('Session error:', err);
    logout(false);
  }
  renderAuthUI();
}

function renderAuthUI() {
  const container = document.getElementById('authContainer');
  const adminBtn = document.getElementById('adminPanelBtn');
  const myOrdersBtn = document.getElementById('myOrdersBtn');

  if (state.user) {
    const isAdmin = state.user.role === 'admin';
    if (adminBtn) adminBtn.classList.toggle('hidden', !isAdmin);
    if (myOrdersBtn) myOrdersBtn.classList.remove('hidden');

    container.innerHTML = `
      <div class="flex items-center gap-2">
        <img src="${state.user.avatar}" class="w-8 h-8 rounded-full border border-slate-300 object-cover" alt="User">
        <div class="hidden sm:block text-left text-xs">
          <span class="font-bold text-slate-800 block leading-tight">${state.user.name}</span>
          <span class="text-[10px] ${isAdmin ? 'text-amber-600 font-bold' : 'text-slate-400'} font-mono uppercase">${state.user.role}</span>
        </div>
        <button onclick="logout(true)" title="Sign Out" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg text-sm ml-1">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    `;
  } else {
    if (adminBtn) adminBtn.classList.add('hidden');
    if (myOrdersBtn) myOrdersBtn.classList.add('hidden');
    container.innerHTML = `
      <button onclick="openAuthModal('login')" class="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-sm">
        Sign In
      </button>
    `;
  }
}

async function demoLogin(role) {
  const creds = role === 'admin' 
    ? { email: 'admin@techvault.io', password: 'admin123' } 
    : { email: 'shivam@techvault.io', password: 'customer123' };

  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(creds)
    });
    const data = await res.json();
    if (data.success) {
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('techvault_token', data.token);
      renderAuthUI();
      await loadCart();
      showToast(`Switched session to ${data.user.name} (${data.user.role.toUpperCase()})`);
    } else {
      showToast(data.message, 'error');
    }
  } catch (err) {
    showToast('Failed logging in demo account.', 'error');
  }
}

function logout(notify = true) {
  state.token = null;
  state.user = null;
  state.cart = [];
  localStorage.removeItem('techvault_token');
  renderAuthUI();
  updateCartBadge();
  if (notify) showToast('You have been signed out.');
}

// =============================================================================
// CATALOGUE & PRODUCTS
// =============================================================================
async function loadCategories() {
  try {
    const res = await fetch(`${API_BASE}/api/categories`);
    const data = await res.json();
    if (data.success) {
      state.categories = data.categories;
      renderCategories();
    }
  } catch (err) {
    console.error('Failed fetching categories:', err);
  }
}

function renderCategories() {
  const container = document.getElementById('categoryTabs');
  let html = `
    <button onclick="filterCategory('all')" class="cat-pill ${state.activeCategory === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'} text-xs font-semibold px-3.5 py-1.5 rounded-full transition whitespace-nowrap">
      All Products
    </button>
  `;
  for (const cat of state.categories) {
    const active = state.activeCategory === cat.slug;
    html += `
      <button onclick="filterCategory('${cat.slug}')" class="cat-pill ${active ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'} text-xs font-semibold px-3.5 py-1.5 rounded-full transition whitespace-nowrap">
        ${cat.name}
      </button>
    `;
  }
  container.innerHTML = html;
}

async function loadProducts() {
  try {
    let queryUrl = `${API_BASE}/api/products?sort=${state.sortOrder}`;
    if (state.activeCategory !== 'all') {
      queryUrl += `&category=${state.activeCategory}`;
    }
    if (state.searchQuery) {
      queryUrl += `&search=${encodeURIComponent(state.searchQuery)}`;
    }
    const res = await fetch(queryUrl);
    const data = await res.json();
    if (data.success) {
      state.products = data.products;
      renderProducts();
    }
  } catch (err) {
    console.error('Failed loading products:', err);
  }
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  const emptyState = document.getElementById('emptyState');

  if (state.products.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  grid.innerHTML = state.products.map(p => {
    const inStock = p.stock > 0;
    const isWished = state.wishlist.has(p.id);
    return `
      <div class="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group">
        
        <!-- Image & Badges -->
        <div class="relative bg-slate-100 aspect-video overflow-hidden">
          <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
          
          <!-- Category badge -->
          <span class="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-mono px-2 py-0.5 rounded-md">
            ${p.category}
          </span>

          <!-- Wishlist Heart -->
          <button onclick="toggleWishlist('${p.id}')" class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs text-slate-400 hover:text-rose-500 flex items-center justify-center transition shadow-sm">
            <i class="${isWished ? 'fa-solid text-rose-500' : 'fa-regular'} fa-heart text-xs"></i>
          </button>

          ${!inStock ? `
            <div class="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center">
              <span class="bg-rose-600 text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">Sold Out</span>
            </div>
          ` : ''}
        </div>

        <!-- Content -->
        <div class="p-4 flex-1 flex flex-col justify-between">
          <div>
            <!-- Ratings & Reviews -->
            <div class="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
              <span class="text-amber-500 flex items-center gap-0.5 font-bold"><i class="fa-solid fa-star text-[10px]"></i> ${p.rating.toFixed(1)}</span>
              <span class="text-[11px] text-slate-400 font-mono">(${p.reviewsCount} reviews)</span>
            </div>

            <h3 class="text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-sky-600 transition">
              ${p.name}
            </h3>

            <p class="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
              ${p.description}
            </p>
          </div>

          <!-- Price & Action -->
          <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span class="text-base font-extrabold text-slate-900 font-mono">$${p.price}</span>
              ${p.originalPrice > p.price ? `<span class="text-xs text-slate-400 line-through ml-1 font-mono">$${p.originalPrice}</span>` : ''}
              <span class="block text-[10px] ${p.stock <= 5 ? 'text-amber-600 font-bold' : 'text-slate-400'} font-mono">
                ${inStock ? `${p.stock} units available` : 'Out of stock'}
              </span>
            </div>

            <button 
              onclick="handleAddToCart('${p.id}')" 
              ${!inStock ? 'disabled' : ''}
              class="bg-slate-900 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white p-2 rounded-xl transition flex items-center justify-center text-xs font-semibold gap-1.5 shadow-sm"
              title="Add to Cart"
            >
              <i class="fa-solid fa-cart-plus"></i>
              <span class="hidden sm:inline">Add</span>
            </button>
          </div>

        </div>

      </div>
    `;
  }).join('');
}

function filterCategory(slug) {
  state.activeCategory = slug;
  renderCategories();
  loadProducts();
}

function handleSearch(val) {
  state.searchQuery = val.trim();
  loadProducts();
}

function handleSortChange(val) {
  state.sortOrder = val;
  loadProducts();
}

function resetFilters() {
  state.activeCategory = 'all';
  state.searchQuery = '';
  state.sortOrder = 'featured';
  document.getElementById('searchInput').value = '';
  document.getElementById('sortSelect').value = 'featured';
  renderCategories();
  loadProducts();
}

function toggleWishlist(productId) {
  if (state.wishlist.has(productId)) {
    state.wishlist.delete(productId);
    showToast('Removed from wishlist');
  } else {
    state.wishlist.add(productId);
    showToast('Saved to your wishlist! ❤️');
  }
  renderProducts();
}

// =============================================================================
// CART MANAGEMENT
// =============================================================================
async function loadCart() {
  if (!state.token) {
    state.cart = [];
    updateCartBadge();
    renderCartDrawer();
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/cart`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      state.cart = data.items;
      state.cartSubtotal = data.subtotal;
      updateCartBadge();
      renderCartDrawer();
    }
  } catch (err) {
    console.error('Cart fetch failed:', err);
  }
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  const count = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  badge.textContent = count;
  const tag = document.getElementById('cartCountTag');
  if (tag) tag.textContent = `${count} items`;
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) checkoutBtn.disabled = count === 0;
}

function toggleCartDrawer(open) {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartDrawerBackdrop');
  if (open) {
    drawer.classList.remove('translate-x-full');
    backdrop.classList.remove('hidden');
  } else {
    drawer.classList.add('translate-x-full');
    backdrop.classList.add('hidden');
  }
}

async function handleAddToCart(productId) {
  if (!state.token) {
    showToast('Please sign in to add items to your cart.');
    openAuthModal('login');
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/cart/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ productId, quantity: 1 })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Item added to cart!');
      await loadCart();
      toggleCartDrawer(true);
    } else {
      showToast(data.message, 'error');
    }
  } catch (err) {
    showToast('Failed adding item to cart', 'error');
  }
}

async function updateCartQty(productId, newQty) {
  try {
    const res = await fetch(`${API_BASE}/api/cart/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ productId, quantity: newQty })
    });
    const data = await res.json();
    if (data.success) {
      await loadCart();
    }
  } catch (err) {
    showToast('Failed updating quantity', 'error');
  }
}

async function removeCartItem(productId) {
  try {
    const res = await fetch(`${API_BASE}/api/cart/remove/${productId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      showToast('Item removed from cart.');
      await loadCart();
    }
  } catch (err) {
    showToast('Failed removing item', 'error');
  }
}

function renderCartDrawer() {
  const container = document.getElementById('cartItemsList');
  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 text-slate-400">
        <i class="fa-solid fa-cart-arrow-down text-3xl mb-2"></i>
        <p class="text-xs">Your shopping cart is currently empty.</p>
      </div>
    `;
    updateCartTotals(0);
    return;
  }

  container.innerHTML = state.cart.map(item => {
    const p = item.product;
    return `
      <div class="flex items-center gap-3 bg-slate-50 border border-slate-200/60 p-2.5 rounded-xl">
        <img src="${p.image}" class="w-14 h-14 object-cover rounded-lg border border-slate-200">
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-bold text-slate-900 truncate">${p.name}</h4>
          <span class="text-xs font-mono font-bold text-sky-600 block mt-0.5">$${p.price}</span>
          <div class="flex items-center gap-2 mt-1.5">
            <button onclick="updateCartQty('${p.id}', ${item.quantity - 1})" class="w-5 h-5 rounded bg-white border border-slate-300 text-xs flex items-center justify-center hover:bg-slate-100">-</button>
            <span class="text-xs font-mono font-bold px-1">${item.quantity}</span>
            <button onclick="updateCartQty('${p.id}', ${item.quantity + 1})" class="w-5 h-5 rounded bg-white border border-slate-300 text-xs flex items-center justify-center hover:bg-slate-100">+</button>
          </div>
        </div>
        <button onclick="removeCartItem('${p.id}')" class="text-slate-400 hover:text-rose-500 p-1.5">
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </div>
    `;
  }).join('');

  updateCartTotals(state.cartSubtotal);
}

function updateCartTotals(subtotal) {
  const shipping = subtotal > 300 || subtotal === 0 ? 0 : 25;
  const tax = Math.round(subtotal * 0.12);
  const total = subtotal + shipping + tax;

  document.getElementById('cartSubtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('cartShipping').textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
  document.getElementById('cartTax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('cartTotal').textContent = `$${total.toFixed(2)}`;
  
  const modalTotal = document.getElementById('checkoutModalTotal');
  if (modalTotal) modalTotal.textContent = `$${total.toFixed(2)}`;
}

// =============================================================================
// CHECKOUT & ORDERS
// =============================================================================
function openCheckoutModal() {
  if (!state.token || !state.user) {
    showToast('Please sign in before checkout.');
    openAuthModal('login');
    return;
  }
  toggleCartDrawer(false);
  document.getElementById('shipName').value = state.user.name;
  document.getElementById('checkoutModal').classList.remove('hidden');
}

function closeCheckoutModal() {
  document.getElementById('checkoutModal').classList.add('hidden');
}

async function handlePlaceOrder(e) {
  e.preventDefault();
  const submitBtn = document.getElementById('submitOrderBtn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> Authorizing...`;

  const orderPayload = {
    address: {
      fullName: document.getElementById('shipName').value,
      phone: document.getElementById('shipPhone').value,
      addressLine: document.getElementById('shipAddress').value,
      city: document.getElementById('shipCity').value,
      postalCode: document.getElementById('shipZip').value
    },
    paymentMethod: 'Test Card (Simulation Approved)'
  };

  try {
    const res = await fetch(`${API_BASE}/api/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify(orderPayload)
    });
    const data = await res.json();
    if (data.success) {
      closeCheckoutModal();
      showToast('Order confirmed and paid!');
      await loadCart();
      await loadProducts(); // Refresh stock numbers
      openOrderSuccessModal(data.order);
    } else {
      showToast(data.message, 'error');
    }
  } catch (err) {
    showToast('Failed placing order. Try again.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Authorize &amp; Place Order`;
  }
}

function openOrderSuccessModal(order) {
  document.getElementById('confirmedOrderId').textContent = order.id;
  document.getElementById('confirmedTrackingCode').textContent = order.trackingNumber;
  document.getElementById('confirmedTotalAmount').textContent = `$${order.total.toFixed(2)}`;
  document.getElementById('orderSuccessModal').classList.remove('hidden');
}

function closeOrderSuccessModal() {
  document.getElementById('orderSuccessModal').classList.add('hidden');
}

async function openMyOrdersModal() {
  if (!state.token) return;
  const modal = document.getElementById('myOrdersModal');
  const container = document.getElementById('ordersListContainer');
  modal.classList.remove('hidden');
  container.innerHTML = `<div class="text-center py-6 text-xs text-slate-400">Loading orders...</div>`;

  try {
    const res = await fetch(`${API_BASE}/api/orders/my-orders`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success && data.orders.length > 0) {
      container.innerHTML = data.orders.map(o => `
        <div class="border border-slate-200 rounded-xl p-4 bg-slate-50 text-xs space-y-2">
          <div class="flex justify-between items-center pb-2 border-b border-slate-200">
            <div>
              <span class="font-bold text-slate-900">${o.id}</span>
              <span class="text-slate-400 ml-2 font-mono">${new Date(o.createdAt).toLocaleDateString()}</span>
            </div>
            <span class="px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
              o.orderStatus === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
              o.orderStatus === 'Shipped' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'
            }">${o.orderStatus}</span>
          </div>
          <div class="space-y-1">
            ${o.items.map(it => `
              <div class="flex justify-between text-slate-600">
                <span>${it.name} x ${it.quantity}</span>
                <span class="font-mono font-bold">$${it.price * it.quantity}</span>
              </div>
            `).join('')}
          </div>
          <div class="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
            <span>Total Paid</span>
            <span class="font-mono text-sky-600">$${o.total.toFixed(2)}</span>
          </div>
        </div>
      `).join('');
    } else {
      container.innerHTML = `<div class="text-center py-8 text-xs text-slate-400">No previous orders found.</div>`;
    }
  } catch (err) {
    container.innerHTML = `<div class="text-center py-6 text-xs text-rose-500">Failed loading orders.</div>`;
  }
}

function closeMyOrdersModal() {
  document.getElementById('myOrdersModal').classList.add('hidden');
}

// =============================================================================
// ADMIN PANEL OPERATIONS
// =============================================================================
function openAdminModal() {
  if (!state.user || state.user.role !== 'admin') {
    showToast('Admin privilege required.', 'error');
    return;
  }
  document.getElementById('adminModal').classList.remove('hidden');
  switchAdminTab('inventory');
}

function closeAdminModal() {
  document.getElementById('adminModal').classList.add('hidden');
}

function switchAdminTab(tab) {
  const invTab = document.getElementById('adminTabInventory');
  const ordTab = document.getElementById('adminTabOrders');
  const staTab = document.getElementById('adminTabStats');
  const btnInv = document.getElementById('tabBtnInventory');
  const btnOrd = document.getElementById('tabBtnOrders');
  const btnSta = document.getElementById('tabBtnStats');

  invTab.classList.toggle('hidden', tab !== 'inventory');
  ordTab.classList.toggle('hidden', tab !== 'orders');
  staTab.classList.toggle('hidden', tab !== 'stats');

  btnInv.className = tab === 'inventory' ? 'py-3 border-b-2 border-sky-600 text-sky-600' : 'py-3 border-b-2 border-transparent text-slate-500 hover:text-slate-800';
  btnOrd.className = tab === 'orders' ? 'py-3 border-b-2 border-sky-600 text-sky-600' : 'py-3 border-b-2 border-transparent text-slate-500 hover:text-slate-800';
  btnSta.className = tab === 'stats' ? 'py-3 border-b-2 border-sky-600 text-sky-600' : 'py-3 border-b-2 border-transparent text-slate-500 hover:text-slate-800';

  if (tab === 'inventory') renderAdminProducts();
  if (tab === 'orders') renderAdminOrders();
  if (tab === 'stats') renderAdminStats();
}

function renderAdminProducts() {
  const tbody = document.getElementById('adminProductTableBody');
  tbody.innerHTML = state.products.map(p => `
    <tr class="hover:bg-slate-50">
      <td class="p-3 font-medium text-slate-900 flex items-center gap-2">
        <img src="${p.image}" class="w-8 h-8 rounded object-cover border border-slate-200">
        <span class="truncate max-w-xs">${p.name}</span>
      </td>
      <td class="p-3">${p.category}</td>
      <td class="p-3 font-mono font-bold">$${p.price}</td>
      <td class="p-3 font-mono">${p.stock}</td>
      <td class="p-3 text-right">
        <button onclick="handleDeleteProduct('${p.id}')" class="text-rose-600 hover:text-rose-800 font-bold p-1">Delete</button>
      </td>
    </tr>
  `).join('');
}

function toggleAddProductForm() {
  const form = document.getElementById('addProductForm');
  form.classList.toggle('hidden');
}

async function handleCreateProduct(e) {
  e.preventDefault();
  const payload = {
    name: document.getElementById('newProdName').value,
    category: document.getElementById('newProdCategory').value,
    price: Number(document.getElementById('newProdPrice').value),
    stock: Number(document.getElementById('newProdStock').value),
    image: document.getElementById('newProdImage').value,
    description: document.getElementById('newProdDesc').value
  };

  try {
    const res = await fetch(`${API_BASE}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      showToast('Product added to inventory!');
      toggleAddProductForm();
      await loadProducts();
      renderAdminProducts();
    } else {
      showToast(data.message, 'error');
    }
  } catch (err) {
    showToast('Failed creating product', 'error');
  }
}

async function handleDeleteProduct(id) {
  if (!confirm('Are you sure you want to delete this inventory item?')) return;
  try {
    const res = await fetch(`${API_BASE}/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      showToast('Product removed.');
      await loadProducts();
      renderAdminProducts();
    }
  } catch (err) {
    showToast('Failed deleting product', 'error');
  }
}

async function renderAdminOrders() {
  const tbody = document.getElementById('adminOrdersTableBody');
  tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-slate-400">Loading orders...</td></tr>`;
  try {
    const res = await fetch(`${API_BASE}/api/admin/orders`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      tbody.innerHTML = data.orders.map(o => `
        <tr class="hover:bg-slate-50">
          <td class="p-3 font-bold font-mono">${o.id}</td>
          <td class="p-3">${o.userName}</td>
          <td class="p-3 font-mono">${o.items.length} item(s)</td>
          <td class="p-3 font-mono font-bold">$${o.total.toFixed(2)}</td>
          <td class="p-3 font-bold uppercase text-[10px]">${o.orderStatus}</td>
          <td class="p-3">
            <select onchange="updateOrderStatusAdmin('${o.id}', this.value)" class="border border-slate-300 rounded p-1 text-xs">
              <option value="Placed" ${o.orderStatus === 'Placed' ? 'selected' : ''}>Placed</option>
              <option value="Confirmed" ${o.orderStatus === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
              <option value="Shipped" ${o.orderStatus === 'Shipped' ? 'selected' : ''}>Shipped</option>
              <option value="Delivered" ${o.orderStatus === 'Delivered' ? 'selected' : ''}>Delivered</option>
            </select>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-rose-500">Failed to fetch orders</td></tr>`;
  }
}

async function updateOrderStatusAdmin(orderId, status) {
  try {
    const res = await fetch(`${API_BASE}/api/admin/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`Order ${orderId} updated to ${status}`);
    }
  } catch (err) {
    showToast('Failed updating order status', 'error');
  }
}

async function renderAdminStats() {
  const container = document.getElementById('adminStatsGrid');
  try {
    const res = await fetch(`${API_BASE}/api/admin/stats`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success) {
      const s = data.stats;
      container.innerHTML = `
        <div class="bg-slate-50 border border-slate-200 p-4 rounded-xl">
          <span class="text-slate-500 text-xs">Total Sales Volume</span>
          <h3 class="text-xl font-bold font-mono text-emerald-600 mt-1">$${s.totalSales.toFixed(2)}</h3>
        </div>
        <div class="bg-slate-50 border border-slate-200 p-4 rounded-xl">
          <span class="text-slate-500 text-xs">Orders Processed</span>
          <h3 class="text-xl font-bold font-mono text-sky-600 mt-1">${s.totalOrders}</h3>
        </div>
        <div class="bg-slate-50 border border-slate-200 p-4 rounded-xl">
          <span class="text-slate-500 text-xs">Active Products</span>
          <h3 class="text-xl font-bold font-mono text-slate-800 mt-1">${s.totalProducts}</h3>
        </div>
        <div class="bg-slate-50 border border-slate-200 p-4 rounded-xl">
          <span class="text-slate-500 text-xs">Registered Customers</span>
          <h3 class="text-xl font-bold font-mono text-slate-800 mt-1">${s.totalCustomers}</h3>
        </div>
      `;
    }
  } catch (err) {
    container.innerHTML = `<div class="col-span-4 text-center text-xs text-rose-500">Failed loading analytics.</div>`;
  }
}

// =============================================================================
// AUTH MODAL UI
// =============================================================================
function openAuthModal(mode = 'login') {
  state.authMode = mode;
  switchAuthTab(mode);
  document.getElementById('authErrorMsg').classList.add('hidden');
  document.getElementById('authModal').classList.remove('hidden');
}

function closeAuthModal() {
  document.getElementById('authModal').classList.add('hidden');
}

function switchAuthTab(mode) {
  state.authMode = mode;
  const isReg = mode === 'register';
  document.getElementById('authNameField').classList.toggle('hidden', !isReg);
  document.getElementById('authModalTitle').textContent = isReg ? 'Create TechVault Account' : 'Sign In to TechVault';
  document.getElementById('authSubmitBtn').textContent = isReg ? 'Create Account' : 'Sign In';

  const tabLog = document.getElementById('tabAuthLogin');
  const tabReg = document.getElementById('tabAuthRegister');
  tabLog.className = isReg ? 'flex-1 py-2 border-b-2 border-transparent text-slate-500 hover:text-slate-800' : 'flex-1 py-2 border-b-2 border-sky-600 text-sky-600';
  tabReg.className = isReg ? 'flex-1 py-2 border-b-2 border-sky-600 text-sky-600' : 'flex-1 py-2 border-b-2 border-transparent text-slate-500 hover:text-slate-800';
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const errDiv = document.getElementById('authErrorMsg');
  errDiv.classList.add('hidden');

  const email = document.getElementById('authEmail').value;
  const password = document.getElementById('authPassword').value;
  const isReg = state.authMode === 'register';
  const url = isReg ? `${API_BASE}/api/auth/register` : `${API_BASE}/api/auth/login`;

  const payload = { email, password };
  if (isReg) {
    payload.name = document.getElementById('authName').value || 'New User';
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('techvault_token', data.token);
      renderAuthUI();
      closeAuthModal();
      await loadCart();
      showToast(`Welcome back, ${data.user.name}!`);
    } else {
      errDiv.textContent = data.message;
      errDiv.classList.remove('hidden');
    }
  } catch (err) {
    errDiv.textContent = 'Network or server error occurred.';
    errDiv.classList.remove('hidden');
  }
}

function openQuickOrder() {
  if (state.products.length > 0) {
    handleAddToCart(state.products[0].id);
  }
}

function navigateHome() {
  resetFilters();
}
