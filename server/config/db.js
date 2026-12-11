const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const { getInitialSeedData } = require('../utils/seedData');

const DB_FILE = path.join(__dirname, '..', 'data', 'ecommerce_db.json');

const dbState = {
  mode: 'file', // 'mongodb' | 'file'
  fileData: null
};

function ensureFileStore() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  if (!fs.existsSync(DB_FILE)) {
    dbState.fileData = getInitialSeedData();
    saveFileStore();
    return;
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    // Upgrade legacy non-bcrypt hashes or missing fields seamlessly
    const seed = getInitialSeedData();
    const needsUpgrade = !Array.isArray(parsed.users) ||
      parsed.users.some((u) => !String(u.passwordHash || '').startsWith('$2'));
    if (needsUpgrade) {
      dbState.fileData = seed;
      saveFileStore();
    } else {
      dbState.fileData = parsed;
    }
  } catch (err) {
    dbState.fileData = getInitialSeedData();
    saveFileStore();
  }
}

function saveFileStore() {
  if (!dbState.fileData) return;
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(dbState.fileData, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_FILE);
}

async function seedMongoIfEmpty() {
  const count = await User.countDocuments();
  if (count > 0) return;

  const seed = getInitialSeedData();
  await Category.insertMany(seed.categories.map((c) => ({ categoryId: c.id, ...c })));
  await User.insertMany(seed.users.map((u) => ({ userId: u.id, ...u })));
  await Product.insertMany(seed.products.map((p) => ({ productId: p.id, ...p })));

  const cartDocs = Object.entries(seed.carts).map(([userId, items]) => ({ userId, items }));
  if (cartDocs.length) await Cart.insertMany(cartDocs);

  await Order.insertMany(seed.orders.map((o) => ({ orderId: o.id, ...o })));
  console.log('[MongoDB] Initialized collections and seeded TechVault data.');
}

async function connectDatabase() {
  const mongoUri = (process.env.MONGO_URI || '').trim();
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 6000 });
      dbState.mode = 'mongodb';
      console.log('[MongoDB] Connected cleanly via Mongoose.');
      await seedMongoIfEmpty();
      return dbState;
    } catch (err) {
      console.warn('[MongoDB] Connection failed, falling back to local document store:', err.message);
    }
  }

  dbState.mode = 'file';
  ensureFileStore();
  console.log('[DB] Running with persistent document store (set MONGO_URI for MongoDB Atlas).');
  return dbState;
}

module.exports = { connectDatabase, dbState, saveFileStore };
