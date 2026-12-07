import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Trash2,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  Truck,
  Sparkles,
  Package,
} from "lucide-react";
import { useStore } from "../context/storecontext";
import PhoneAuthModal from "./PhoneAuthModal";
import { resolveImageUrl } from "../utils/resolveImage";

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    isCartOpen,
    closeCart,
    cart = [],
    updateQuantity,
    removeFromCart,
    isPhoneVerified,
    customerSession,
    cmsData,
  } = useStore();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const totalCartItems = cart.reduce(
    (sum, item) => sum + (item.qty || 1),
    0
  );

  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.qty || 1),
    0
  );

  const totalMRP = cart.reduce((sum, item) => {
    const original = item.strike_price
      ? Number(item.strike_price)
      : item.originalPrice
      ? Number(item.originalPrice)
      : Number(item.price) + 60;
    return sum + original * (item.qty || 1);
  }, 0);

  const totalSaved = Math.max(0, totalMRP - subtotal);
  const freeThreshold = Number(cmsData?.cartPage?.freeDeliveryThreshold) || 499;
  const deliveryCharge = subtotal >= freeThreshold ? 0 : 50;
  const finalTotal = subtotal + deliveryCharge;

  const handleCheckoutClick = (e) => {
    e.preventDefault();
    if (!cart || cart.length === 0) return;

    if (isPhoneVerified) {
      closeCart();
      navigate("/cart", { state: { step: 2 } });
    } else {
      setIsAuthModalOpen(true);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeCart();
    };
    if (isCartOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isCartOpen, closeCart]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[100000] overflow-hidden font-sans select-none">
          {/* Subtle Dark Glass Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm"
          />

          {/* Drawer Container with Glassmorphism */}
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-6 sm:pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="w-screen max-w-md bg-white/85 backdrop-blur-2xl border-l border-white/60 shadow-[-16px_0_40px_rgba(0,0,0,0.12)] flex flex-col"
            >
              {/* 1. TOP HEADER (FROSTED GLASS) */}
              <div className="p-4 sm:p-5 bg-white/70 backdrop-blur-xl border-b border-stone-200/50 flex items-center justify-between text-stone-900 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#ECF9E5]/90 backdrop-blur-md text-[#409715] border border-[#409715]/20 flex items-center justify-center font-bold shadow-xs">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-stone-900 tracking-tight">
                      Your Harvest Bag
                    </h2>
                    <span className="text-xs text-stone-500 font-medium">
                      {totalCartItems} {totalCartItems === 1 ? "item" : "items"} ready for dispatch
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeCart}
                  className="p-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100/70 transition-colors cursor-pointer"
                  title="Close Cart"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Delivery Progress Banner */}
              {cart.length > 0 && (
                <div className="px-5 py-3 bg-[#ECF9E5]/80 backdrop-blur-md border-b border-[#D8F2CA] space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between text-xs text-stone-800">
                    {subtotal >= 499 ? (
                      <div className="flex items-center gap-1.5 text-[#409715] font-bold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Free Sunday farm dispatch unlocked!</span>
                      </div>
                    ) : (
                      <span>
                        Add items worth{" "}
                        <strong className="text-[#409715]">
                          ₹{499 - subtotal}
                        </strong>{" "}
                        more for Free Delivery
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-stone-500">
                      Min ₹499
                    </span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full bg-stone-200/80 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#409715] h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (subtotal / 499) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* 2. MIDDLE ITEMS LIST (FROSTED GLASSWELL) */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-stone-50/40 backdrop-blur-sm space-y-3">
                {!cart || cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                    <div className="w-16 h-16 rounded-3xl bg-[#ECF9E5] text-[#409715] flex items-center justify-center">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-base font-extrabold text-stone-900">
                        Your bag is empty
                      </p>
                      <p className="text-xs text-stone-500 mt-1 max-w-xs leading-relaxed">
                        Explore wood-pressed oils, unpolished rice, native sweeteners, and wild honey.
                      </p>
                    </div>
                    <Link
                      to="/shop"
                      onClick={closeCart}
                      className="px-6 py-2.5 bg-[#409715] hover:bg-[#337A10] text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition-all shadow-md shadow-[#409715]/20 cursor-pointer"
                    >
                      Browse Harvest Catalog
                    </Link>
                  </div>
                ) : (
                  cart.map((item) => {
                    const originalPrice = item.originalPrice
                      ? Number(item.originalPrice)
                      : Number(item.price) + 60;
                    const discount = originalPrice - Number(item.price);

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 bg-white/75 backdrop-blur-xl rounded-2xl border border-white/80 shadow-[0_4px_20px_rgba(0,0,0,0.03),0_1px_2px_rgba(255,255,255,0.8)_inset] flex gap-3.5 items-center text-left transition-all hover:border-[#409715]/40 hover:shadow-[0_8px_24px_rgba(64,151,21,0.08)]"
                      >
                        {/* Image Thumbnail */}
                        <div className="w-16 h-16 rounded-xl bg-white/60 backdrop-blur-sm border border-stone-100 shrink-0 p-1 flex items-center justify-center overflow-hidden">
                          {item.image ? (
                            <img
                              src={resolveImageUrl(item.image)}
                              alt={item.name}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-emerald-800 bg-emerald-50 rounded-lg">
                              <Package className="w-6 h-6 stroke-[1.5]" />
                            </div>
                          )}
                        </div>

                        {/* Item Details */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                            {item.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-bold text-[#409715] px-2 py-0.5 rounded-md bg-[#ECF9E5] border border-[#409715]/20">
                              {item.unit || "Standard Pack"}
                            </span>
                            {discount > 0 && (
                              <span className="text-[10px] text-stone-400 line-through">
                                ₹{originalPrice}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between mt-2.5">
                            {/* Quantity Stepper Pill */}
                            <div className="flex items-center gap-1 border border-stone-200/80 bg-white/60 backdrop-blur-md rounded-xl p-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white text-xs font-bold text-stone-700 transition-colors cursor-pointer"
                              >
                                -
                              </button>
                              <span className="w-5 text-center text-xs font-black text-stone-900 font-mono">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white text-xs font-bold text-stone-700 transition-colors cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            {/* Item Total Price & Delete */}
                            <div className="flex items-center gap-2.5">
                              <span className="text-xs sm:text-sm font-black text-stone-900 font-mono">
                                ₹{(Number(item.price) || 0) * (item.qty || 1)}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="text-stone-400 hover:text-rose-600 transition-colors p-1 rounded-lg hover:bg-rose-50 cursor-pointer"
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* 3. CALCULATION & CHECKOUT (FROSTED GLASS SURFACE) */}
              {cart && cart.length > 0 && (
                <div className="p-4 sm:p-5 bg-white/85 backdrop-blur-2xl border-t border-white/80 shadow-[0_-8px_30px_rgba(0,0,0,0.05)] space-y-3.5 text-stone-900 shrink-0">
                  <div className="space-y-1.5 text-xs text-left">
                    <div className="flex justify-between text-stone-500 font-medium">
                      <span>Total MRP</span>
                      <span className="line-through font-mono">
                        ₹{totalMRP}
                      </span>
                    </div>

                    {totalSaved > 0 && (
                      <div className="flex justify-between text-[#409715] font-bold">
                        <span>Harvest Direct Discount</span>
                        <span className="font-mono">-₹{totalSaved}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-stone-600 font-medium">
                      <span>Subtotal</span>
                      <span className="text-stone-900 font-bold font-mono">
                        ₹{subtotal}
                      </span>
                    </div>

                    <div className="flex justify-between text-stone-600 font-medium">
                      <span>Sunday Delivery Fee</span>
                      {deliveryCharge === 0 ? (
                        <span className="text-[#409715] font-bold">
                          FREE{" "}
                          <span className="line-through text-stone-400 font-normal ml-1">
                            ₹50
                          </span>
                        </span>
                      ) : (
                        <span className="text-stone-900 font-bold font-mono">
                          ₹50
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between text-sm font-bold text-stone-900 pt-2.5 border-t border-stone-200/60">
                      <span>Total Payable</span>
                      <span className="text-lg font-black text-[#409715] font-mono">
                        ₹{finalTotal}
                      </span>
                    </div>
                  </div>

                  {isPhoneVerified && (
                    <div className="px-3.5 py-2 rounded-xl bg-[#ECF9E5]/90 backdrop-blur-md border border-[#D8F2CA] flex items-center justify-between text-[11px]">
                      <span className="text-[#409715] font-bold flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified Account: +91 {customerSession?.phone}
                      </span>
                      <span className="text-[#409715] font-bold text-[10px] uppercase">
                        Ready
                      </span>
                    </div>
                  )}

                  {/* Checkout Button */}
                  <button
                    type="button"
                    onClick={handleCheckoutClick}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#409715] hover:bg-[#337A10] text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-md shadow-[#409715]/25 transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-stone-500 font-medium">
                    <Truck className="w-3.5 h-3.5 text-[#409715]" />
                    Cash on Delivery (COD) & Online UPI Available
                  </p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Customer Phone OTP Gate */}
          <PhoneAuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onSuccess={() => {
              setIsAuthModalOpen(false);
              closeCart();
              navigate("/cart", { state: { step: 2 } });
            }}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
