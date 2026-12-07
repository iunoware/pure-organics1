import React from "react";
import {
  X,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Award,
  Thermometer,
  Trees,
  Download,
} from "lucide-react";

export default function PurityCertificateModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-6 bg-stone-950/80 backdrop-blur-md select-none font-sans overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#FBF9F5] rounded-3xl shadow-2xl border border-stone-300 overflow-hidden text-stone-900 my-auto text-left"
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
        <div className="p-6 sm:p-8 bg-gradient-to-b from-[#E2F2E2] to-[#FBF9F5] border-b border-stone-200">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#409715] bg-white px-2.5 py-0.5 rounded-full border border-emerald-300 shadow-2xs">
              Verified Purity Ledger
            </span>
            <span className="text-[10px] font-mono text-stone-500">
              Batch #PO-2026-NABL
            </span>
          </div>

          <h2
            style={{ fontFamily: "'Newsreader', Georgia, serif" }}
            className="text-2xl sm:text-3xl font-medium text-stone-950 tracking-tight leading-tight"
          >
            Zero Adulteration.{" "}
            <span className="text-[#409715] italic font-normal">
              100% Certified Mara Chekku.
            </span>
          </h2>

          <p className="mt-2 text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
            Every batch of Pure Organics oil is pressed in authentic Vaagai wood mortars,
            naturally sun-filtered, and tested at NABL-accredited food safety labs.
          </p>
        </div>

        {/* 4 Trust Pillars & Proof Points */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* 1. NABL Lab Report */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#409715] flex items-center justify-center shrink-0 border border-emerald-200">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <span>NABL Accredited Lab Analysis</span>
                  <CheckCircle2 className="w-4 h-4 text-[#409715]" />
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  Zero mineral oil • Free fatty acids &lt; 1.2% • Peroxide value &lt; 5 meq/kg
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[9px] font-mono bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200">
                    Test Standard: FSSAI-2024
                  </span>
                  <span className="text-[9px] font-mono bg-emerald-50 text-[#409715] px-2 py-0.5 rounded border border-emerald-200 font-bold">
                    100% Negative for Argemone Oil
                  </span>
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#409715] bg-[#E2F2E2] px-3 py-1 rounded-full whitespace-nowrap self-end sm:self-center">
              PASSED
            </span>
          </div>

          {/* 2. Vaagai Wood Chekku Temperature Log */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                <Thermometer className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <span>Sub-38°C True Cold Press Guarantee</span>
                  <CheckCircle2 className="w-4 h-4 text-[#409715]" />
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  Albizia lebbeck (Vaagai) wood absorbs heat during crushing.
                  Retains full Vitamin E, natural polyphenols, and original aroma.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[9px] font-mono bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200">
                    Max Extraction Temp: 36.4°C
                  </span>
                  <span className="text-[9px] font-mono bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200 font-bold">
                    Zero Chemical Solvents
                  </span>
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#409715] bg-[#E2F2E2] px-3 py-1 rounded-full whitespace-nowrap self-end sm:self-center">
              CERTIFIED
            </span>
          </div>

          {/* 3. FSSAI License & Regulatory Compliance */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 border border-blue-200">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <span>FSSAI Licensed & Inspected Facility</span>
                  <CheckCircle2 className="w-4 h-4 text-[#409715]" />
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  License No: 12423008000451 • Tamil Nadu Food Safety and Standards Authority
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[9px] font-mono bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200">
                    Valid Through: 2028
                  </span>
                  <span className="text-[9px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200 font-bold">
                    Food Grade UV Glass Bottling
                  </span>
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#409715] bg-[#E2F2E2] px-3 py-1 rounded-full whitespace-nowrap self-end sm:self-center">
              VERIFIED
            </span>
          </div>

          {/* 4. Direct Farmer Cooperative Origin */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 border border-stone-200">
                <Trees className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <span>Direct Farmer Origin • Erode & Kangeyam</span>
                  <CheckCircle2 className="w-4 h-4 text-[#409715]" />
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  Native TMV-7 groundnuts and Karuppu Ellu directly sourced from regional farming clusters.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[9px] font-mono bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200">
                    Sun-Dried on Cotton Cloth
                  </span>
                  <span className="text-[9px] font-mono bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200">
                    Zero Bleaching
                  </span>
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#409715] bg-[#E2F2E2] px-3 py-1 rounded-full whitespace-nowrap self-end sm:self-center">
              SINGLE ORIGIN
            </span>
          </div>
        </div>

        {/* Footer with verification statement */}
        <div className="p-4 sm:p-6 bg-stone-100 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#409715]" />
            <span>Guaranteed 100% pure cold-pressed mara chekku oil.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-full bg-[#1D4708] hover:bg-[#409715] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            Close Certificate
          </button>
        </div>
      </div>
    </div>
  );
}
