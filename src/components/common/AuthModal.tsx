import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { User, Role } from '../../types';
import { X, Shield, UserCheck, Key, Lock, CheckCircle2, Sparkles, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, currentUser, setCurrentUser, switchUserRole, addToast } = useStore();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(true);

  const availableRoles: { role: Role; label: string; desc: string }[] = [
    { role: 'super_admin', label: 'Super Admin', desc: 'Full platform access, G2G Sourcing, Inventory Vault, Settings' },
    { role: 'product_manager', label: 'Product Manager', desc: 'Catalog, pricing, variation protection & import queues' },
    { role: 'order_manager', label: 'Order Manager', desc: 'Order fulfillment, digital keys dispatch & DHL tracking' },
    { role: 'customer', label: 'Customer', desc: 'Storefront shopper with instant digital key locker' }
  ];

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const isAdm = email.toLowerCase().includes('admin');
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: name || email.split('@')[0],
      email,
      role: isAdm ? 'super_admin' : 'customer',
      twoFactorEnabled: false,
      addresses: [],
      totalSpent: 0,
      ordersCount: 0,
      wishlist: [],
      status: 'active',
      createdAt: new Date().toISOString()
    };
    setCurrentUser(newUser);
    addToast('success', 'Logged In', `Welcome back, ${newUser.name}!`);
    setIsAuthModalOpen(false);
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAuthModalOpen(false)}
            className="absolute inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-md rounded-2xl bg-[#0F111A] border border-white/10 shadow-2xl p-6 overflow-hidden z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-display">PlayBeat Security & Roles</h3>
                  <p className="text-xs text-neutral-400">Session Switcher & Authentication</p>
                </div>
              </div>

              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Demo Switcher */}
            <div className="mt-4 space-y-3">
              <div className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span>Instant Demo Role Switcher</span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {availableRoles.map((r) => (
                  <button
                    key={r.role}
                    onClick={() => {
                      switchUserRole(r.role);
                      setIsAuthModalOpen(false);
                    }}
                    className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                      currentUser.role === r.role
                        ? 'bg-red-500/15 border-red-500/40 text-white shadow-sm shadow-red-950/40'
                        : 'bg-[#141622] border-white/5 hover:bg-white/5 text-neutral-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg mt-0.5 ${currentUser.role === r.role ? 'bg-red-600 text-white' : 'bg-white/5 text-neutral-400'}`}>
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold font-display flex items-center justify-between">
                        <span>{r.label}</span>
                        {currentUser.role === r.role && (
                          <span className="text-[10px] text-red-400 font-mono flex items-center gap-1 font-bold">
                            <CheckCircle2 className="w-3 h-3" /> ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-0.5 leading-snug">{r.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Or custom email login */}
            <div className="mt-5 pt-4 border-t border-white/10">
              <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider font-mono mb-2">
                {isLoginMode ? 'Login with Custom Account' : 'Create PlayBeat Account'}
              </div>

              <form onSubmit={handleCustomLogin} className="space-y-2.5">
                {!isLoginMode && (
                  <div>
                    <input
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-[#141622] rounded-xl border border-white/10 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500/50"
                    />
                  </div>
                )}

                <div>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-[#141622] rounded-xl border border-white/10 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500/50"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold font-display shadow-md shadow-red-600/30 transition-colors"
                >
                  {isLoginMode ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              <div className="mt-3 text-center">
                <button
                  onClick={() => setIsLoginMode(!isLoginMode)}
                  className="text-xs text-neutral-400 hover:text-red-400 transition-colors underline"
                >
                  {isLoginMode ? "Don't have an account? Register" : 'Already have an account? Sign In'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
