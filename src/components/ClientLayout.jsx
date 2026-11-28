import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import AnnouncementBar from "./AnnouncementBar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import DiscountModal from "./DiscountModal";
import StorefrontChatbot from "./StorefrontChatbot";

export default function ClientLayout() {
  const [isDiscountOpen, setIsDiscountOpen] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.removeItem("organic_discount_dismissed");
      localStorage.removeItem("organic_discount_dismissed");
    } catch {
      /* ignore */
    }

    const timer = setTimeout(() => {
      setIsDiscountOpen(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const handleCloseDiscount = () => {
    setIsDiscountOpen(false);
  };

  const handleSubmitDiscount = (formData) => {
    console.log("Discount form lead captured:", formData);
    setIsDiscountOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen w-full max-w-full bg-[var(--color-canvas)] text-[var(--color-primary-dark)] font-body antialiased selection:bg-[var(--color-primary)] selection:text-white relative m-0 p-0 space-y-0 overflow-x-hidden">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <AnnouncementBar />

      {/* 2. NAVBAR (NO overflow-hidden, so dropdowns display properly) */}
      <Navbar />

      <CartDrawer />

      {/* 3. MAIN CONTENT */}
      <main className="flex-1 w-full bg-[var(--color-canvas)] m-0 p-0">
        <Outlet />
      </main>

      {/* 4. FOOTER */}
      <Footer />

      <DiscountModal
        isOpen={isDiscountOpen}
        onClose={handleCloseDiscount}
        onSubmit={handleSubmitDiscount}
      />

      <StorefrontChatbot />
    </div>
  );
}
