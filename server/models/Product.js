const mongoose = require('mongoose');

const reviewSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    createdAt: { type: String, required: true }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    categoryId: { type: String, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    variants: { type: [String], default: ['Standard Edition'] },
    image: { type: String, required: true },
    description: { type: String, required: true, trim: true },
    reviews: { type: [reviewSubSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
