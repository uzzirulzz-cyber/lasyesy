import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { ProductVariation } from '../../types';
import {
  X,
  Star,
  Zap,
  Truck,
  ShieldCheck,
  Heart,
  ShoppingCart,
  ArrowRight,
  Maximize2,
  CheckCircle2,
  Lock,
  RotateCcw,
  Copy,
  Info,
  Scale
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProduct,
    setSelectedProduct,
    addToCart,
    toggleWishlist,
    wishlist,
    formatPrice,
    setIsCheckoutOpen,
    toggleCompare,
    setIsCompareModalOpen
  } = useStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariation, setSelectedVariation] = useState<ProductVariation | undefined>(
    selectedProduct?.variations && selectedProduct.variations.length > 0 ? selectedProduct.variations[0] : undefined
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'delivery' | 'reviews'>('details');

  if (!selectedProduct) return null;

  const currentPrice = selectedVariation ? selectedVariation.price : selectedProduct.price;
  const isSaved = wishlist.includes(selectedProduct.id);
  const isPhysical = selectedProduct.productType === 'physical_projector';

  const handleBuyNow = () => {
    addToCart(selectedProduct, selectedVariation, quantity);
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedVariation, quantity);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-5xl rounded-3xl bg-[#0D0D12] border border-white/15 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] p-6 sm:p-8 z-10 my-6 max-h-[92vh] overflow-y-auto"
        >
          {/* Close Button */}
          <button
            onClick={() => setSelectedProduct(null)}
            className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors z-20 border border-white/5"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT: GALLERY */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 shadow-inner">
                <img
                  src={selectedProduct.images[activeImageIndex] || selectedProduct.images[0]}
                  alt={selectedProduct.title}
                  className="w-full h-full object-cover"
                />

                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  {isPhysical ? (
                    <span className="px-3 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold font-mono uppercase tracking-wider shadow-md">
                      4K HARDWARE
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold font-mono uppercase tracking-wider shadow-md">
                      INSTANT DIGITAL DELIVERY
                    </span>
                  )}
                </div>
              </div>

              {/* Thumbnails */}
              {selectedProduct.images.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {selectedProduct.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 bg-zinc-950 shrink-0 transition-all ${
                        activeImageIndex === idx ? 'border-red-500 ring-2 ring-red-500/30' : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Assurance Box */}
              <div className="p-4 rounded-2xl bg-[#131318] border border-white/10 space-y-2 text-xs text-zinc-300">
                <div className="font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>PlayBeat Verified Guarantee</span>
                </div>
                <div className="space-y-1 text-xs text-zinc-400">
                  <p>• 100% Genuine, tested, and unactivated product license key or original factory-sealed unit.</p>
                  <p>• {isPhysical ? 'DHL Express 2-4 days worldwide tracked delivery with 3-year warranty.' : 'Instant delivery directly onto your screen and emailed PDF invoice in under 5 seconds.'}</p>
                </div>
              </div>
            </div>

            {/* RIGHT: DETAILS & ACTIONS */}
            <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
              <div>
                {/* Meta Bar */}
                <div className="flex items-center justify-between text-xs font-mono text-zinc-400 pb-2 border-b border-white/10">
                  <span>SKU: <span className="text-zinc-200">{selectedProduct.sku}</span></span>
                  <div className="flex items-center gap-1.5 text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="font-bold text-amber-300">{selectedProduct.rating}</span>
                    <span className="text-zinc-400">({selectedProduct.reviewCount} reviews)</span>
                  </div>
                </div>

                {/* Title */}
                <h1 className="text-xl sm:text-2xl font-bold text-white font-display mt-3 leading-snug">
                  {selectedProduct.title}
                </h1>

                {/* Short Description */}
                <p className="text-xs sm:text-sm text-zinc-300 mt-2 leading-relaxed">
                  {selectedProduct.shortDescription}
                </p>

                {/* Variation Selector (Duplicate Protected) */}
                {selectedProduct.variations && selectedProduct.variations.length > 0 && (
                  <div className="mt-5 space-y-2">
                    <label className="text-xs font-mono font-bold text-zinc-400 uppercase block">
                      Choose {selectedProduct.variations[0].type}:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.variations.map((v) => {
                        const isSelected = selectedVariation?.id === v.id;
                        return (
                          <button
                            key={v.id}
                            onClick={() => setSelectedVariation(v)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all ${
                              isSelected
                                ? 'bg-red-600/20 text-red-400 font-bold border border-red-500/50 shadow-sm'
                                : 'bg-[#141418] hover:bg-white/10 text-zinc-300 border border-white/10'
                            }`}
                          >
                            <span>{v.value}</span>
                            <span className="ml-1.5 opacity-80 text-[11px]">({formatPrice(v.price)})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Price Display */}
                <div className="mt-6 p-4 rounded-2xl bg-[#141418] border border-white/10 flex items-center justify-between shadow-inner">
                  <div>
                    {selectedProduct.compareAtPrice > currentPrice && (
                      <div className="text-xs text-zinc-400 line-through font-mono">
                        {formatPrice(selectedProduct.compareAtPrice)}
                      </div>
                    )}
                    <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                      {formatPrice(currentPrice)}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-mono font-bold border border-emerald-500/30">
                      {selectedProduct.stock > 0 ? `IN STOCK (${selectedProduct.stock})` : 'SOLD OUT'}
                    </span>
                    <div className="text-xs text-zinc-400 mt-1">
                      {isPhysical ? 'Free Insured Shipping' : 'Instant Key Delivery'}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 space-y-3">
                  <div className="flex gap-3">
                    <button
                      onClick={handleBuyNow}
                      className="flex-1 py-3.5 rounded-xl btn-primary text-sm font-bold font-display flex items-center justify-center gap-2"
                    >
                      <span>Instant Buy / Checkout</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={handleAddToCart}
                      className="px-5 py-3.5 rounded-xl btn-secondary text-sm font-bold font-display flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => toggleWishlist(selectedProduct.id)}
                      className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'text-red-500 fill-red-500' : ''}`} />
                      <span>{isSaved ? 'Saved to Wishlist' : 'Add to Wishlist'}</span>
                    </button>

                    {isPhysical && (
                      <button
                        onClick={() => {
                          toggleCompare(selectedProduct);
                          setIsCompareModalOpen(true);
                        }}
                        className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-mono"
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>Compare Specs Side-by-Side</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Tabs: Specs / Details / Delivery */}
              <div className="pt-6 border-t border-white/10">
                <div className="flex gap-4 border-b border-white/10 pb-2 text-xs font-semibold">
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`pb-1 transition-colors ${activeTab === 'details' ? 'text-red-400 border-b-2 border-red-500 font-bold' : 'text-zinc-400 hover:text-white'}`}
                  >
                    Overview
                  </button>
                  {isPhysical && (
                    <button
                      onClick={() => setActiveTab('specs')}
                      className={`pb-1 transition-colors ${activeTab === 'specs' ? 'text-red-400 border-b-2 border-red-500 font-bold' : 'text-zinc-400 hover:text-white'}`}
                    >
                      Technical Specs
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('delivery')}
                    className={`pb-1 transition-colors ${activeTab === 'delivery' ? 'text-red-400 border-b-2 border-red-500 font-bold' : 'text-zinc-400 hover:text-white'}`}
                  >
                    {isPhysical ? 'Logistics & Shipping' : 'Key Vault Delivery'}
                  </button>
                </div>

                <div className="mt-3 text-xs sm:text-sm text-zinc-300">
                  {activeTab === 'details' && (
                    <p className="leading-relaxed text-zinc-300">{selectedProduct.description}</p>
                  )}

                  {activeTab === 'specs' && isPhysical && selectedProduct.projectorSpecs && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-[#141418] border border-white/5">
                        <span className="text-zinc-400 font-mono">Resolution:</span> {selectedProduct.projectorSpecs.nativeResolution}
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#141418] border border-white/5">
                        <span className="text-zinc-400 font-mono">Brightness:</span> {selectedProduct.projectorSpecs.brightness}
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#141418] border border-white/5">
                        <span className="text-zinc-400 font-mono">Throw Ratio:</span> {selectedProduct.projectorSpecs.throwRatio}
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#141418] border border-white/5">
                        <span className="text-zinc-400 font-mono">Audio:</span> {selectedProduct.projectorSpecs.speakerSpecs}
                      </div>
                    </div>
                  )}

                  {activeTab === 'delivery' && (
                    <div className="space-y-2 text-zinc-300 leading-relaxed">
                      {isPhysical ? (
                        <p>Orders are dispatched within 24 hours from verified warehouse hubs via DHL / FedEx. Full tracking code sent via email and available in your Customer Portal.</p>
                      ) : (
                        <p>License keys and redemption guides are generated immediately upon completed checkout. You can access your keys in the instant reveal screen or anytime in your Customer Portal locker.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
