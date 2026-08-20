import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { PaymentGateway, Order, OrderItem } from '../../types';
import {
  X,
  CreditCard,
  Lock,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Download,
  Truck,
  Zap,
  ArrowRight,
  Sparkles,
  MessageCircle,
  ExternalLink,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    clearCart,
    cartSubtotal,
    appliedCoupon,
    formatPrice,
    currentUser,
    addToast,
    setIsCustomerPortalOpen,
    currency
  } = useStore();

  const [email, setEmail] = useState(currentUser.email || '');
  const [name, setName] = useState(currentUser.name || '');
  const [phone, setPhone] = useState('+1 (555) 019-2834');
  const [street, setStreet] = useState('742 Evergreen Terrace');
  const [city, setCity] = useState('Beverly Hills');
  const [country, setCountry] = useState('United States');
  const [zip, setZip] = useState('90210');

  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('stripe');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExp, setCardExp] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');

  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const hasPhysical = cart.some(i => i.product.productType === 'physical_projector');

  const discountAmount = appliedCoupon
    ? appliedCoupon.discountType === 'percentage'
      ? (cartSubtotal * appliedCoupon.discountValue) / 100
      : appliedCoupon.discountValue
    : 0;

  const estimatedTax = Number((cartSubtotal * 0.05).toFixed(2));
  const finalTotal = Math.max(0, Number((cartSubtotal - discountAmount + estimatedTax).toFixed(2)));

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) {
      addToast('error', 'Missing Information', 'Please provide your email address for instant digital key delivery.');
      return;
    }

    setIsProcessing(true);

    // Simulate Payment Gateway API Request & Automatic Key Generation
    setTimeout(() => {
      const orderItems: OrderItem[] = cart.map(item => {
        const unitPrice = item.variation ? item.variation.price : item.product.price;
        const isPhys = item.product.productType === 'physical_projector';
        const generatedKey = isPhys
          ? undefined
          : `PB-${item.product.sku.slice(0, 4)}-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

        return {
          productId: item.productId,
          productTitle: item.product.title,
          productType: item.product.productType,
          quantity: item.quantity,
          unitPrice,
          totalPrice: unitPrice * item.quantity,
          variation: item.variation,
          licenseKeys: generatedKey ? [generatedKey] : undefined,
          trackingNumber: isPhys ? `DHL-${Math.floor(100000000 + Math.random() * 900000000)}` : undefined
        };
      });

      const newOrder: Order = {
        id: `PB-ORD-${Date.now().toString().slice(-6)}`,
        userId: currentUser.id,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        items: orderItems,
        subtotal: cartSubtotal,
        discount: discountAmount,
        couponCode: appliedCoupon?.code,
        tax: estimatedTax,
        shippingFee: 0,
        total: finalTotal,
        currency: currency.code,
        paymentGateway: selectedGateway,
        paymentStatus: 'paid',
        orderStatus: 'completed',
        digitalDeliveredAt: new Date().toISOString(),
        shippingAddress: hasPhysical ? {
          street,
          city,
          state: 'CA',
          country,
          postalCode: zip
        } : undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setCompletedOrder(newOrder);
      setIsProcessing(false);
      clearCart();
      addToast('success', 'Payment Successful!', `Order ${newOrder.id} confirmed. Digital keys are ready.`);
    }, 1200);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    addToast('success', 'Key Copied', 'License key copied to clipboard.');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const gateways: { id: PaymentGateway; name: string; tag: string; badgeColor: string }[] = [
    { id: 'stripe', name: 'Credit Card / Apple Pay', tag: 'Stripe 256-bit', badgeColor: 'text-indigo-400 border-indigo-500/30' },
    { id: 'lemonsqueezy', name: 'Lemon Squeezy', tag: 'Global SaaS Checkout', badgeColor: 'text-amber-400 border-amber-500/30' },
    { id: 'paypal', name: 'PayPal One-Click', tag: 'Buyer Protection', badgeColor: 'text-blue-400 border-blue-500/30' },
    { id: 'jazzcash', name: 'JazzCash Direct', tag: 'Pakistan Mobile Wallet', badgeColor: 'text-red-400 border-red-500/30' },
    { id: 'easypaisa', name: 'Easypaisa Gateway', tag: 'Instant QR / OTC', badgeColor: 'text-emerald-400 border-emerald-500/30' },
    { id: 'crypto', name: 'Crypto (USDT / BTC)', tag: 'Zero-Fee Web3', badgeColor: 'text-cyan-400 border-cyan-500/30' }
  ];

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isProcessing && setIsCheckoutOpen(false)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-4xl rounded-3xl bg-[#0F111A] border border-white/15 shadow-2xl p-6 sm:p-8 z-10 my-6 max-h-[92vh] overflow-y-auto"
          >
            {/* Top Close Button */}
            {!isProcessing && (
              <button
                onClick={() => {
                  setIsCheckoutOpen(false);
                  setCompletedOrder(null);
                }}
                className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {/* ORDER SUCCESS SCREEN WITH INSTANT KEY VAULT */}
            {completedOrder ? (
              <div className="space-y-6 text-center py-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg shadow-emerald-950/40">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-mono text-xs font-bold border border-emerald-500/30">
                    PAYMENT CONFIRMED • ORDER #{completedOrder.id}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-3">
                    Your Digital Assets Are Ready!
                  </h2>
                  <p className="text-xs text-neutral-400 max-w-md mx-auto mt-1">
                    A permanent invoice and backup keys have been dispatched to <span className="text-white font-mono">{completedOrder.customerEmail}</span>.
                  </p>
                </div>

                {/* Digital Key Locker Box */}
                <div className="max-w-2xl mx-auto rounded-2xl bg-[#141622] border border-white/10 p-5 text-left space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2 text-xs">
                    <span className="font-bold text-white font-display flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-emerald-400" />
                      <span>Instant Digital Key Vault</span>
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">UNACTIVATED & VERIFIED</span>
                  </div>

                  <div className="space-y-3">
                    {completedOrder.items.map((item, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white truncate">{item.productTitle}</span>
                          <span className="text-xs font-mono text-neutral-400">Qty: {item.quantity}</span>
                        </div>

                        {item.licenseKeys && item.licenseKeys.map((key, kIdx) => (
                          <div key={kIdx} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0F111A] border border-white/10 font-mono text-xs text-emerald-400">
                            <span className="font-bold tracking-wider truncate">{key}</span>
                            <button
                              onClick={() => copyToClipboard(key)}
                              className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] flex items-center gap-1 shrink-0 transition-colors"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{copiedKey === key ? 'COPIED!' : 'COPY'}</span>
                            </button>
                          </div>
                        ))}

                        {item.trackingNumber && (
                          <div className="flex items-center justify-between p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs font-mono text-red-300">
                            <span className="flex items-center gap-1.5">
                              <Truck className="w-3.5 h-3.5 text-red-400" />
                              <span>DHL Tracking: <strong className="text-white">{item.trackingNumber}</strong></span>
                            </span>
                            <span className="text-[10px] text-neutral-400">Departing Warehouse</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setIsCustomerPortalOpen(true);
                    }}
                    className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold font-display transition-colors flex items-center gap-2"
                  >
                    <span>View in Customer Locker</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setCompletedOrder(null);
                    }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-white text-xs font-bold font-display shadow-lg shadow-red-950/40"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            ) : (
              /* CHECKOUT FORM VIEW */
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                  <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white font-display">
                      Secure 256-Bit Checkout
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Instant digital key revelation upon successful payment authorization.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleProcessPayment} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* LEFT: BILLING & PAYMENT OPTIONS */}
                  <div className="lg:col-span-7 space-y-5">
                    {/* Customer Email & Name */}
                    <div className="space-y-3">
                      <div className="text-xs font-mono font-bold text-neutral-300 uppercase tracking-wider">
                        1. Delivery Recipient Details
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-neutral-400 mb-1">Full Name</label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-[#141622] rounded-xl border border-white/10 px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500/50"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-neutral-400 mb-1">Email (For Digital Keys)</label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[#141622] rounded-xl border border-white/10 px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500/50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Shipping Address (If Projector is in cart) */}
                    {hasPhysical && (
                      <div className="space-y-3 pt-2">
                        <div className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5" />
                          <span>2. DHL Insured Shipping Address (Hardware)</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] text-neutral-400 mb-1">Street Address</label>
                            <input
                              type="text"
                              value={street}
                              onChange={(e) => setStreet(e.target.value)}
                              className="w-full bg-[#141622] rounded-xl border border-white/10 px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] text-neutral-400 mb-1">City</label>
                            <input
                              type="text"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              className="w-full bg-[#141622] rounded-xl border border-white/10 px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] text-neutral-400 mb-1">Country / Postal Code</label>
                            <input
                              type="text"
                              value={`${country} - ${zip}`}
                              onChange={(e) => setCountry(e.target.value)}
                              className="w-full bg-[#141622] rounded-xl border border-white/10 px-3 py-2 text-xs text-white"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Payment Gateways Selection */}
                    <div className="space-y-3 pt-2">
                      <div className="text-xs font-mono font-bold text-neutral-300 uppercase tracking-wider">
                        {hasPhysical ? '3.' : '2.'} Select Payment Method
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {gateways.map((gw) => (
                          <button
                            key={gw.id}
                            type="button"
                            onClick={() => setSelectedGateway(gw.id)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              selectedGateway === gw.id
                                ? 'bg-red-500/15 border-red-500/50 shadow-md shadow-red-950/30'
                                : 'bg-[#141622] hover:bg-white/5 border-white/10'
                            }`}
                          >
                            <div className="text-xs font-bold text-white leading-tight font-display">{gw.name}</div>
                            <div className={`text-[10px] mt-1 font-mono ${selectedGateway === gw.id ? 'text-red-400 font-bold' : 'text-neutral-400'}`}>
                              {gw.tag}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Card fields */}
                    {selectedGateway === 'stripe' && (
                      <div className="p-4 rounded-2xl bg-[#141622] border border-white/5 space-y-3">
                        <div className="flex items-center justify-between text-xs text-neutral-300 font-mono">
                          <span>Card Information</span>
                          <span className="text-emerald-400 flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Test Sandbox Ready
                          </span>
                        </div>

                        <div>
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full bg-black/50 rounded-xl border border-white/10 px-3 py-2 text-xs font-mono text-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={cardExp}
                            onChange={(e) => setCardExp(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full bg-black/50 rounded-xl border border-white/10 px-3 py-2 text-xs font-mono text-white"
                          />
                          <input
                            type="text"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            placeholder="CVC"
                            className="w-full bg-black/50 rounded-xl border border-white/10 px-3 py-2 text-xs font-mono text-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT: ORDER SUMMARY & SUBMIT */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="p-5 rounded-2xl bg-[#141622] border border-white/10 space-y-4">
                      <div className="text-xs font-mono font-bold text-white uppercase tracking-wider pb-2 border-b border-white/5">
                        Order Summary ({cart.length} items)
                      </div>

                      {/* Items brief */}
                      <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                        {cart.map((item) => {
                          const unitPrice = item.variation ? item.variation.price : item.product.price;
                          return (
                            <div key={`${item.productId}-${item.variation?.id}`} className="flex justify-between text-xs">
                              <div className="truncate pr-2">
                                <div className="text-white font-medium truncate">{item.product.title}</div>
                                <div className="text-[10px] text-neutral-400 font-mono">
                                  Qty: {item.quantity} {item.variation && `• ${item.variation.value}`}
                                </div>
                              </div>
                              <span className="font-mono text-white font-bold shrink-0">{formatPrice(unitPrice * item.quantity)}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Totals */}
                      <div className="space-y-1.5 text-xs pt-3 border-t border-white/5">
                        <div className="flex justify-between text-neutral-400">
                          <span>Subtotal</span>
                          <span className="font-mono text-white">{formatPrice(cartSubtotal)}</span>
                        </div>

                        {discountAmount > 0 && (
                          <div className="flex justify-between text-red-400 font-mono">
                            <span>Discount</span>
                            <span>-{formatPrice(discountAmount)}</span>
                          </div>
                        )}

                        <div className="flex justify-between text-neutral-400">
                          <span>Estimated Tax</span>
                          <span className="font-mono text-white">{formatPrice(estimatedTax)}</span>
                        </div>

                        <div className="flex justify-between text-neutral-400">
                          <span>Express Shipping</span>
                          <span className="text-emerald-400 font-mono">FREE</span>
                        </div>

                        <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                          <span>Total Amount</span>
                          <span className="text-base text-red-400 font-mono">{formatPrice(finalTotal)}</span>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold font-display shadow-lg shadow-red-600/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            <span>Authorizing & Allocating Keys...</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Lock className="w-4 h-4" />
                            <span>Pay {formatPrice(finalTotal)} & Reveal Keys</span>
                          </div>
                        )}
                      </button>

                      <div className="text-[10px] text-neutral-400 text-center font-mono">
                        Instant key reveal on screen + encrypted PDF to {email || 'your email'}
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
