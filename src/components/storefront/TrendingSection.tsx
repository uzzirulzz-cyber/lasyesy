import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Product, ProductVariation } from '../../types';
import {
  Star,
  ShoppingCart,
  Heart,
  Zap,
  Truck,
  ArrowRight,
  ShieldCheck,
  Filter,
  Check,
  Sparkles,
  Flame,
  Clock,
  Award,
  TrendingUp,
  X
} from 'lucide-react';
import { motion } from 'motion/react';

export const TrendingSection: React.FC = () => {
  const {
    products,
    categories,
    selectedCategory,
    setSelectedCategory,
    productTypeFilter,
    setProductTypeFilter,
    addToCart,
    toggleWishlist,
    wishlist,
    setSelectedProduct,
    formatPrice,
    setIsCheckoutOpen,
    activePromoFilter,
    setActivePromoFilter
  } = useStore();

  const [sortOption, setSortOption] = useState<'featured' | 'price-low' | 'price-high' | 'rating' | 'best-selling'>('featured');
  const [selectedVariations, setSelectedVariations] = useState<{ [productId: string]: ProductVariation }>({});

  // Filter products based on selected category, product type & activePromoFilter
  let filtered = products.filter(p => {
    if (p.status !== 'published') return false;
    if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
    if (productTypeFilter !== 'all' && p.productType !== productTypeFilter) return false;

    // Apply Promo Filter
    if (activePromoFilter === 'limited-time') {
      return p.isLimitedTime || (p.compareAtPrice && p.compareAtPrice > p.price);
    }
    if (activePromoFilter === 'flash-deals') {
      return p.compareAtPrice && p.compareAtPrice > p.price;
    }
    if (activePromoFilter === 'trending-week') {
      return p.isTrendingWeek || p.isTrending || p.rating >= 4.8;
    }
    if (activePromoFilter === 'best-sellers') {
      return (p.totalSold && p.totalSold > 30) || p.rating >= 4.9;
    }

    return true;
  });

  if (sortOption === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortOption === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortOption === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sortOption === 'best-selling') {
    filtered.sort((a, b) => (b.totalSold || 0) - (a.totalSold || 0));
  } else {
    filtered.sort((a, b) => ((b.isTrendingWeek || b.isTrending) ? 1 : 0) - ((a.isTrendingWeek || a.isTrending) ? 1 : 0));
  }

  const handleSelectVariation = (productId: string, variant: ProductVariation) => {
    setSelectedVariations(prev => ({ ...prev, [productId]: variant }));
  };

  const handleInstantBuy = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const activeVar = selectedVariations[product.id] || (product.variations && product.variations.length > 0 ? product.variations[0] : undefined);
    addToCart(product, activeVar, 1);
    setIsCheckoutOpen(true);
  };

  const getFilterTitle = () => {
    switch (activePromoFilter) {
      case 'limited-time': return 'Limited-Time Offers & Timed Drops';
      case 'flash-deals': return 'Flash Deals & Special Offers';
      case 'trending-week': return 'Trending This Week';
      case 'best-sellers': return 'Best Sellers & Top Rated Assets';
      default: return 'Trending Products & Digital Drops';
    }
  };

  return (
    <section id="catalog" className="w-full py-12 lg:py-16 px-4 sm:px-6 bg-[#08152F] border-b border-[#26334A] relative">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* SECTION HEADER & CONTROLS */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-[#26334A]">
          <div>
            <div className="text-xs font-bold text-[#1769FF] uppercase tracking-[0.2em] font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-3.5 bg-[#1769FF] rounded-sm inline-block shadow-[0_0_8px_rgba(23,105,255,0.6)]" />
              <span>Verified Catalog</span>
              {activePromoFilter !== 'all' && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-[#FFC928]/15 text-[#FFC928] border border-[#FFC928]/30 text-[10px] font-mono flex items-center gap-1">
                  <span>Filtered: {activePromoFilter.replace('-', ' ')}</span>
                  <button onClick={() => setActivePromoFilter('all')} className="hover:text-white">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-display mt-1">
              {getFilterTitle()}
            </h2>
          </div>

          {/* Type Switcher & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Product Type Tabs */}
            <div className="flex items-center p-1 rounded-xl bg-[#10182A] border border-[#26334A] text-xs font-mono shadow-inner">
              <button
                onClick={() => setProductTypeFilter('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider transition-all ${
                  productTypeFilter === 'all'
                    ? 'btn-primary font-bold shadow-md'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                All ({products.filter(p => p.status === 'published').length})
              </button>
              <button
                onClick={() => setProductTypeFilter('digital')}
                className={`px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  productTypeFilter === 'digital'
                    ? 'btn-primary font-bold shadow-md'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Zap className="w-3 h-3" />
                Digital ({products.filter(p => p.productType === 'digital' && p.status === 'published').length})
              </button>
              <button
                onClick={() => setProductTypeFilter('physical_projector')}
                className={`px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  productTypeFilter === 'physical_projector'
                    ? 'btn-primary font-bold shadow-md'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Truck className="w-3 h-3" />
                4K Projectors ({products.filter(p => p.productType === 'physical_projector' && p.status === 'published').length})
              </button>
            </div>

            {/* Sort Selector */}
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as any)}
              className="bg-[#10182A] border border-[#26334A] text-slate-200 text-xs font-mono rounded-xl px-3 py-2 focus:outline-none focus:border-[#1769FF] shadow-inner"
            >
              <option value="featured">Sort: Featured & Hot</option>
              <option value="best-selling">Sort: Best Sellers</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* PRODUCT GRID */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center rounded-2xl bg-[#10182A] border border-[#26334A] p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#1769FF]/10 text-[#1769FF] flex items-center justify-center mx-auto border border-[#1769FF]/20">
              <Filter className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">No products found for this filter</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your category, promotional filter, or search query to explore our complete verified inventory.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setProductTypeFilter('all');
                setActivePromoFilter('all');
              }}
              className="px-4 py-2 rounded-xl btn-primary text-xs font-bold uppercase tracking-wider"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((product) => {
              const hasVariations = product.variations && product.variations.length > 0;
              const activeVariation = selectedVariations[product.id] || (hasVariations ? product.variations[0] : undefined);
              const currentPrice = activeVariation ? activeVariation.price : product.price;
              const isWishlisted = wishlist.includes(product.id);
              const isPhysical = product.productType === 'physical_projector';

              return (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="product-card-surface rounded-2xl overflow-hidden cursor-pointer group flex flex-col justify-between transition-all duration-300"
                >
                  {/* Top Image & Badges */}
                  <div>
                    <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden border-b border-[#26334A]">
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10182A] via-transparent to-transparent opacity-80" />

                      {/* Top Badges */}
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                        {product.offerBadgeText ? (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase backdrop-blur-md shadow-sm ${
                            product.offerBadgeColor === 'yellow'
                              ? 'bg-[#FFC928]/90 text-slate-950'
                              : product.offerBadgeColor === 'red'
                              ? 'bg-[#FF304F]/90 text-white'
                              : 'bg-[#1769FF]/90 text-white'
                          }`}>
                            {product.offerBadgeText}
                          </span>
                        ) : isPhysical ? (
                          <span className="px-2 py-0.5 rounded bg-[#1769FF]/90 text-white font-mono text-[10px] font-bold tracking-wider uppercase backdrop-blur-md shadow-sm flex items-center gap-1">
                            <Truck className="w-3 h-3" />
                            Tracked 4K
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-[#00D99A]/90 text-slate-950 font-mono text-[10px] font-bold tracking-wider uppercase backdrop-blur-md shadow-sm flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            Instant Key
                          </span>
                        )}

                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <span className="px-2 py-0.5 rounded bg-[#FF304F]/90 text-white font-mono text-[10px] font-bold tracking-wider uppercase backdrop-blur-md shadow-sm">
                            {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}% OFF
                          </span>
                        )}
                      </div>

                      {/* Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        className={`absolute top-2.5 right-2.5 p-2 rounded-xl backdrop-blur-md transition-all ${
                          isWishlisted
                            ? 'bg-[#FF304F] text-white shadow-md'
                            : 'bg-black/60 text-slate-300 hover:text-white hover:bg-black/80'
                        }`}
                        aria-label="Toggle Wishlist"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Card Content */}
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>{product.categoryName}</span>
                        <div className="flex items-center gap-1 text-[#FFC928]">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="font-bold text-slate-200">{product.rating}</span>
                          <span className="text-slate-500">({product.reviewCount})</span>
                        </div>
                      </div>

                      <h3 className="font-bold text-white text-sm line-clamp-2 leading-snug group-hover:text-[#1769FF] transition-colors">
                        {product.title}
                      </h3>

                      {/* Variation Chips Selector */}
                      {hasVariations && product.variations.length > 1 && (
                        <div className="space-y-1 pt-1" onClick={(e) => e.stopPropagation()}>
                          <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Select Tier / Package:</div>
                          <div className="flex flex-wrap gap-1">
                            {product.variations.slice(0, 3).map((v) => (
                              <button
                                key={v.id}
                                onClick={() => handleSelectVariation(product.id, v)}
                                className={`px-2 py-1 rounded-md text-[10px] font-mono transition-all border truncate max-w-[140px] ${
                                  activeVariation?.id === v.id
                                    ? 'bg-[#1769FF]/20 text-[#287BFF] border-[#1769FF]/50 font-bold shadow-sm'
                                    : 'bg-[#08152F] text-slate-400 border-[#26334A] hover:text-slate-200'
                                }`}
                              >
                                {v.value || v.type}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom / Price & CTAs */}
                  <div className="p-4 pt-0 border-t border-[#26334A]/80 mt-2 space-y-3">
                    <div className="flex items-baseline justify-between pt-3">
                      <div>
                        {product.compareAtPrice && product.compareAtPrice > currentPrice && (
                          <span className="text-xs text-slate-500 line-through mr-2 font-mono">
                            {formatPrice(product.compareAtPrice)}
                          </span>
                        )}
                        <span className="text-lg font-black text-white font-mono">
                          {formatPrice(currentPrice)}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {product.totalSold || 48}+ Sold
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => addToCart(product, activeVariation, 1)}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-xl btn-secondary text-xs font-bold text-slate-200 hover:text-white"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                      <button
                        onClick={(e) => handleInstantBuy(product, e)}
                        className="flex items-center justify-center gap-1 py-2 rounded-xl btn-primary text-xs font-bold uppercase tracking-wider"
                      >
                        <span>Buy Now</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
