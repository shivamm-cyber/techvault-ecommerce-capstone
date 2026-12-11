import React, { useEffect, useState } from 'react';
import { Search, Star, Heart, ShoppingCart, ArrowUpDown, Cpu, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function HomePage({ onSelectProduct }) {
  const { wishlist, addToCart, toggleWishlist, showToast } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts({ category: activeCat, search, sort })
      .then((res) => {
        if (active) setProducts(res.products || []);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCat, search, sort, showToast]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-7 sm:p-10 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-mono font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MERN STACK E-COMMERCE PLATFORM</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Engineering Hardware &amp; Cyber Audit Gear for Builders.
          </h1>
          <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
            Explore RISC-V dev stations, FIDO2 tokens, RF penetration toolkits, and Edge AI compute sticks. Built end-to-end with MongoDB/Mongoose, Express.js, React.js &amp; Node.js.
          </p>
        </div>
        <Cpu className="hidden lg:block w-56 h-56 text-sky-500/10 absolute -right-6 -bottom-6" />
      </section>

      {/* Filter & Search Bar */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search RISC-V, Marauder, Hardware Token, Keyboard..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-500" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-medium"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCat('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
              activeCat === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Gear
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCat(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                activeCat === cat.slug
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="font-bold text-slate-800 text-lg">No products match your filter</p>
          <p className="text-sm text-slate-500 mt-1">Try clearing your search or choosing All Gear.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product) => {
            const wished = wishlist.includes(product.id);
            const inStock = product.stock > 0;
            return (
              <article
                key={product.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col group"
              >
                <div className="relative h-48 overflow-hidden bg-slate-100 cursor-pointer" onClick={() => onSelectProduct(product.id)}>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    title="Toggle Wishlist"
                    className={`absolute top-3 right-3 p-2 rounded-full shadow transition ${
                      wished ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-600 hover:text-rose-500'
                    }`}
                  >
                    <Heart className="w-4 h-4" fill={wished ? 'currentColor' : 'none'} />
                  </button>
                  <span
                    className={`absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      product.stock === 0
                        ? 'bg-rose-600 text-white'
                        : product.stock < 10
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {product.stock === 0 ? 'Out of Stock' : product.stock < 10 ? `Only ${product.stock} left` : 'In Stock'}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-mono font-semibold text-sky-700">{product.category}</span>
                    <span className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {product.rating}
                    </span>
                  </div>
                  <h3
                    onClick={() => onSelectProduct(product.id)}
                    className="font-bold text-slate-900 text-sm leading-snug cursor-pointer hover:text-sky-700 line-clamp-2"
                  >
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 flex-1">{product.description}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-slate-900">${product.price}</span>
                      {product.originalPrice > product.price && (
                        <span className="text-xs text-slate-400 line-through ml-1.5">${product.originalPrice}</span>
                      )}
                    </div>
                    <button
                      disabled={!inStock}
                      onClick={() => addToCart(product.id, 1, product.variants?.[0])}
                      className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
