require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { connectDatabase, dbState } = require('./config/db');
const { protect } = require('./middleware/authMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const productController = require('./controllers/productController');
const cartController = require('./controllers/cartController');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health & System Info
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    stack: 'MERN (MongoDB / Express.js / React.js / Node.js)',
    databaseMode: dbState.mode,
    project: 'TechVault E-Commerce Platform',
    student: 'SHIVAM (2501660042)',
    institution: 'K.R. Mangalam University',
    timestamp: new Date().toISOString()
  });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.get('/api/categories', productController.getCategories);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.get('/api/wishlist', protect, cartController.getWishlist);
app.post('/api/wishlist/toggle', protect, cartController.toggleWishlist);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

// Serve built React SPA (`client/dist`) with fallback
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  app.get('*', (_req, res) => {
    res.status(200).send('TechVault API running. Run "npm run build" to serve the React SPA.');
  });
}

async function startServer(port = PORT) {
  await connectDatabase();
  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`TechVault MERN Server active at http://localhost:${port} (DB: ${dbState.mode})`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[Startup Error]', err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
