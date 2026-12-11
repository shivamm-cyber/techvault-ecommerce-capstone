import React, { useEffect, useState } from 'react';
import { ArrowLeft, Star, ShoppingCart, Heart, ShieldCheck, MessageSquarePlus } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProductDetailPage({ productId, onBack }) {
  const { user, wishlist, addToCart, toggleWishlist, showToast } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [postingReview, setPostingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getProduct(productId)
      .then((res) => {
        setProduct(res.product);
        setSelectedVariant(res.product?.variants?.[0] || 'Standard Edition');
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [productId, showToast]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Sign in first to leave a product review.', 'error');
      return;
    }
    setPostingReview(true);
    try {
      const res = await api.addReview(product.id, { rating, comment });
      setProduct(res.product);
      setComment('');
      showToast('Review added!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPostingReview(false);
    }
  };

  if (loading) {
    return <div className="h-96 rounded-3xl bg-slate-200 animate-pulse" />;
  }

  if (!product) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
        <p className="font-bold text-slate-900 text-lg">Product not found</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-sky-600 text-white rounded-xl text-sm font-bold">
          Back to Store
        </button>
      </div>
    );
  }

  const wished = wishlist.includes(product.id);

  return (
    <div className="space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-sky-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalogue
      </button>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
          <img src={product.image} alt={product.name} className="w-full h-80 sm:h-96 object-cover" />
        </div>

        <div className="flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-mono font-bold">
                {product.category}
              </span>
              <span className="flex items-center gap-1 text-sm font-bold text-amber-500">
                <Star className="w-4 h-4 fill-amber-400" />
                {product.rating} ({product.reviewsCount} reviews)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">{product.name}</h1>
            <p className="text-slate-600 mt-3 leading-relaxed text-sm sm:text-base">{product.description}</p>

            <div className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Select Edition / Variant
              </label>
              <div className="flex flex-wrap gap-2">
                {(product.variants || ['Standard Edition']).map((v) => (
                  <button
                    key={v}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      selectedVariant === v
                        ? 'border-sky-600 bg-sky-50 text-sky-800'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-extrabold text-slate-900">${product.price}</span>
                {product.originalPrice > product.price && (
                  <span className="text-sm text-slate-400 line-through ml-2">${product.originalPrice}</span>
                )}
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${product.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                {product.stock > 0 ? `${product.stock} units available` : 'Out of Stock'}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                disabled={product.stock === 0}
                onClick={() => addToCart(product.id, 1, selectedVariant)}
                className="flex-1 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white font-bold flex items-center justify-center gap-2 transition shadow-md"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Add to Cart</span>
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`px-4 rounded-xl border font-bold flex items-center gap-1.5 transition ${
                  wished ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart className="w-5 h-5" fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>1-Year Hardware Warranty • Free Express Shipping above $150</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">Verified Reviews</h2>
          {!product.reviews || product.reviews.length === 0 ? (
            <p className="text-sm text-slate-500">No written reviews yet. Be the first to review!</p>
          ) : (
            <div className="space-y-3">
              {product.reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{rev.userName}</span>
                    <span className="text-amber-500 font-bold">{'★'.repeat(rev.rating)}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1.5">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleReviewSubmit} className="space-y-3">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 text-sky-600" />
            Write a Review
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Rating</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Comment</label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share performance feedback or build quality notes..."
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
          <button
            disabled={postingReview}
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold"
          >
            {postingReview ? 'Submitting...' : 'Post Review'}
          </button>
        </form>
      </section>
    </div>
  );
}
