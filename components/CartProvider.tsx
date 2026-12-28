"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export type CartProduct = {
  id: string;
  name: string;
  variant: string;
  price: number;
  image: string;
  dimensionsOpen: string;
  dimensionsFolded: string;
  material: string;
};

export type CartItem = CartProduct & {
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (product: CartProduct) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

export function formatIDR(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const prefersReduced = useReducedMotion();

  const addItem = (product: CartProduct) => {
    setCheckoutDone(false);
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsOpen(true);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || items.length === 0) {
      return;
    }
    setCheckoutDone(true);
    setItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}

      {/* Floating WhatsApp Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <a
          href="https://wa.me/6281234567890?text=Halo%20Songxia%2C%20saya%20ingin%20konsultasi%20mengenai%20Meja%20Mahjong%20Putih%20Bulan."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Konsultasi via WhatsApp"
          className="group relative flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_14px_36px_rgba(37,211,102,0.4)] transition-all duration-150 hover:scale-105 hover:bg-[#20bd5a] active:translate-y-0.5 active:scale-90 active:shadow-[0_6px_18px_rgba(37,211,102,0.3)]"
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.75 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.14-.97-.32-1.67-.62-2.94-1.27-4.86-4.23-5.01-4.43-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.78-.37.2 0 .39.01.56.01.18 0 .42-.07.66.5.24.59.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.44.53-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.39-.25.66-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38z" />
          </svg>
        </a>
      </div>

      {/* Glassdoor Slide-Over Cart Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Keranjang Reservasi Songxia"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.45, ease: EASE }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-[#060606]/75 backdrop-blur-sm"
            />

            {/* Frosted Glassdoor Sliding Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: prefersReduced ? 0 : 0.6, ease: EASE }}
              className="liquid-glass relative z-10 flex h-full w-full max-w-[460px] flex-col rounded-l-3xl text-ivory/90"
            >
              {/* Subtle frosted glass vertical door seam highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-brass/40 via-ivory/15 to-transparent"
              />

              {/* Header */}
              <div className="flex items-center justify-between border-b border-ivory/[0.12] px-6 py-5 md:px-8">
                <div>
                  <p className="label-caps text-[10px] text-brass">
                    Glassdoor · Alokasi
                  </p>
                  <h2 className="mt-1 font-serif text-[24px] font-light text-ivory/90">
                    Keranjang Reservasi
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Tutup panel keranjang"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 text-[14px] text-ivory/65 transition-colors duration-300 hover:border-brass hover:text-brass"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 md:px-8">
                {checkoutDone ? (
                  <div className="border-t border-brass/40 pt-8">
                    <p className="label-caps mb-3 text-brass">
                      Simulasi Reservasi Tercatat
                    </p>
                    <h3 className="font-serif text-[26px] font-light text-ivory/90">
                      Terima kasih, {customerName}.
                    </h3>
                    <p className="mt-4 text-[14px] leading-[1.75] text-ivory/55">
                      Ringkasan alokasi unit telah dicatat untuk{" "}
                      <span className="text-ivory/90">{customerEmail}</span>.
                      Tim concierge Songxia akan menghubungi Anda untuk
                      konfirmasi kalibrasi dan pengiriman.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutDone(false);
                        setCustomerName("");
                        setCustomerEmail("");
                        setIsOpen(false);
                      }}
                      className="label-caps mt-8 border-b border-brass pb-1.5 text-brass transition-opacity hover:opacity-75"
                    >
                      Kembali ke katalog
                    </button>
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                    <p className="font-serif text-[22px] font-light text-ivory/75">
                      Belum ada unit dipilih.
                    </p>
                    <p className="mt-3 max-w-[280px] text-[13px] leading-[1.7] text-ivory/45">
                      Pilih varian meja mahjong pada Katalog 3D untuk memulai
                      simulasi alokasi dan reservasi.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex gap-4 border-b border-ivory/[0.1] pb-6"
                      >
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ivory/10 bg-[#12100E]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover [filter:sepia(0.18)_saturate(0.7)_contrast(1.06)_brightness(0.9)]"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-serif text-[17px] font-light text-ivory/90">
                                {item.name}
                              </h3>
                              <p className="mt-0.5 text-[11.5px] text-ivory/50">
                                {item.variant}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="label-caps text-[9.5px] text-ivory/40 transition-colors hover:text-brass"
                            >
                              Hapus
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-ivory/20">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                aria-label="Kurangi jumlah"
                                className="px-2.5 py-1 text-[12px] text-ivory/70 hover:text-brass"
                              >
                                −
                              </button>
                              <span className="px-2.5 font-sans text-[12px] tabular-nums text-ivory/90">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                aria-label="Tambah jumlah"
                                className="px-2.5 py-1 text-[12px] text-ivory/70 hover:text-brass"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-sans text-[13px] tabular-nums text-ivory/85">
                              {formatIDR(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer / Checkout simulation */}
              {items.length > 0 && !checkoutDone && (
                <form
                  onSubmit={handleCheckout}
                  className="border-t border-ivory/[0.12] bg-[#090807]/90 px-6 py-6 md:px-8"
                >
                  <div className="mb-5 flex items-baseline justify-between">
                    <span className="label-caps text-[10.5px] text-ivory/55">
                      Subtotal Estimasi
                    </span>
                    <span className="font-serif text-[22px] font-light tabular-nums text-brass">
                      {formatIDR(subtotal)}
                    </span>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap"
                      className="border-b border-ivory/20 bg-transparent pb-2 text-[13px] text-ivory/90 placeholder:text-ivory/30 focus:border-brass focus:outline-none"
                    />
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Email konfirmasi"
                      className="border-b border-ivory/20 bg-transparent pb-2 text-[13px] text-ivory/90 placeholder:text-ivory/30 focus:border-brass focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-2xl border border-brass bg-brass/10 py-3.5 text-[11px] uppercase tracking-[0.22em] text-brass transition-colors duration-500 ease-heritage hover:bg-brass hover:text-[#060606]"
                  >
                    Simulasi Reservasi Unit
                  </button>
                </form>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </CartContext.Provider>
  );
}
