const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, requireRole } = require('../middleware/authMiddleware');

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.post('/', protect, requireRole('admin'), productController.createProduct);
router.put('/:id', protect, requireRole('admin'), productController.updateProduct);
router.delete('/:id', protect, requireRole('admin'), productController.deleteProduct);
router.post('/:id/reviews', protect, productController.addReview);

module.exports = router;
