import React, { useState } from "react";
import {
  X,
  PackageCheck,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export default function UnboxComboModal({ isOpen, onClose, combo, onAddToCart }) {
  const [added, setAdded] = useState(false);

  if (!isOpen || !combo) return null;

  // Split comma or plus separated items into individual pieces
  const itemList = (combo.items || "")
    .split(/\s*\+\s*/)
    .map((item) => item.trim())
    .filter(Boolean);

  const handleAdd = () => {
    if (onAddToCart) {
      onAddToCart(combo);
      setAdded(true);
      setTimeout(() => {
        setAdded(false);
        onClose?.();
      }, 1500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-6 bg-stone-950/80 backdrop-blur-md select-none font-sans overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#FBF9F5] rounded-3xl shadow-2xl border border-stone-300 overflow-hidden text-stone-900 my-auto text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-40 text-stone-600 hover:text-stone-950 w-9 h-9 rounded-full bg-white/90 border border-stone-300 flex items-center justify-center transition-all cursor-pointer shadow-xs hover:scale-105"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-b from-[#E2F2E2] to-[#FBF9F5] border-b border-stone-200">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#008000] bg-white px-2.5 py-0.5 rounded-full border border-emerald-300 shadow-2xs">
              {combo.badge || "Pantry Combo"}
            </span>
            {combo.serves && (
              <span className="text-[10px] font-mono text-stone-500">
                {combo.serves}
              </span>
            )}
          </div>

          <h2
            style={{ fontFamily: "'Newsreader', Georgia, serif" }}
            className="text-2xl sm:text-3xl font-medium text-stone-950 tracking-tight leading-tight"
          >
            {combo.name}
          </h2>
          {combo.subtitle && (
            <p className="text-xs text-stone-600 mt-0.5 font-medium">
              {combo.subtitle}
            </p>
          )}
        </div>

        {/* Items Breakdown */}
        <div className="p-6 space-y-4 max-h-[50vh] overflow-y-auto">
          <div className="flex items-center justify-between text-xs font-mono text-stone-500 border-b border-stone-200 pb-2">
            <span>UNBOXING MANIFEST ({itemList.length} ITEMS)</span>
            <span className="text-emerald-700 font-bold">100% PURE CHEKKU</span>
          </div>

          <div className="space-y-2.5">
            {itemList.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl p-3 border border-stone-200 shadow-2xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#008000] flex items-center justify-center text-xs font-mono font-bold shrink-0 border border-emerald-200">
                    {idx + 1}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-stone-900 block leading-snug">
                      {item}
                    </span>
                    <span className="text-[10px] font-mono text-stone-500">
                      Food-Grade Packaging • Fresh Harvest
                    </span>
                  </div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-[#008000] shrink-0" />
              </div>
            ))}
          </div>

          {/* Savings Box */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-center justify-between text-xs font-mono">
            <div>
              <span className="block font-bold">BUNDLE DISCOUNT SAVINGS</span>
              <span className="text-[10px] text-amber-800">
                Individual MRP: ₹{combo.originalPrice}
              </span>
            </div>
            <div className="text-right">
              <span className="text-sm font-black text-amber-700 block">
                {combo.savings}
              </span>
              <span className="text-[10px] text-amber-800 font-bold">
                Bundle Price: ₹{combo.price}
              </span>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-4 sm:p-6 bg-stone-100 border-t border-stone-200 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-mono text-stone-400 block uppercase">
              Total Bundle Price
            </span>
            <span className="text-xl font-black text-stone-950">
              ₹{combo.price}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="px-6 py-2.5 rounded-full bg-[#003403] hover:bg-[#008000] text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-2 active:scale-95"
          >
            {added ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>Bundle Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Add Complete Bundle</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
