const { store } = require('../utils/storeAdapter');

exports.getCategories = async (_req, res, next) => {
  try {
    const categories = await store.getCategories();
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};

exports.getProducts = async (req, res, next) => {
  try {
    const products = await store.getProducts({
      category: req.query.category,
      search: req.query.search,
      sort: req.query.sort,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice
    });
    res.json({ success: true, count: products.length, products });
  } catch (err) {
    next(err);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await store.getProductById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, price, categoryId } = req.body;
    if (!name || price === undefined || Number(price) < 0 || !categoryId) {
      return res.status(400).json({ success: false, message: 'Product name, categoryId, and non-negative price are required.' });
    }
    const product = await store.createProduct(req.body);
    res.status(201).json({ success: true, message: 'Product created.', product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const updated = await store.updateProduct(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product updated.', product: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const deleted = await store.deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};

exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment || String(comment).trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Please provide rating (1-5) and a short comment.' });
    }
    const updated = await store.addProductReview(req.params.id, req.user, { rating, comment });
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.status(201).json({ success: true, message: 'Review submitted!', product: updated });
  } catch (err) {
    next(err);
  }
};
