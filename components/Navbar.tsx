"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const NAV_LINKS = [
  { label: "Katalog", href: "#katalog" },
  { label: "Kartu", href: "#kartu-mahjong" },
  { label: "Mekanisme", href: "#mekanisme" },
  { label: "HQQ", href: "#hqq" },
  { label: "Galeri", href: "#galeri" },
  { label: "Reservasi", href: "#reservasi" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full text-[#1d1d1f] transition-all duration-300 ${
        scrolled || menuOpen
          ? "border-b border-black/[0.08] bg-[#fbfbfd]/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-[18px] backdrop-saturate-[160%]"
          : "border-b border-transparent bg-[#fbfbfd]/50 backdrop-blur-[10px]"
      }`}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-12 max-w-[1100px] items-center justify-between px-4 md:px-8"
      >
        <a
          href="#top"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 font-sans text-[15px] font-semibold tracking-tight text-[#1d1d1f] transition-opacity hover:opacity-75"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hqq-logo.png"
            alt="Logo HQQ"
            className="h-7 w-auto object-contain mix-blend-multiply"
          />
          <span>HQQ</span>
        </a>

        {/* Desktop horizontal navigation (>= 1024px) */}
        <ul className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="text-[12px] font-normal text-[#1d1d1f]/80 transition-colors hover:text-[#1d1d1f]"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile & Tablet Hamburger Button (< 1024px) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="flex h-11 w-11 -mr-2 items-center justify-center rounded-full text-[#1d1d1f] transition-colors hover:bg-black/[0.05] active:bg-black/[0.08] lg:hidden"
        >
          <span className="relative flex h-4 w-5 flex-col items-center justify-center">
            <span
              className={`absolute h-[1.75px] w-5 rounded-full bg-current transition-all duration-300 ease-out ${
                menuOpen ? "translate-y-0 rotate-45" : "-translate-y-[5px]"
              }`}
            />
            <span
              className={`absolute h-[1.75px] w-5 rounded-full bg-current transition-all duration-200 ease-out ${
                menuOpen ? "scale-x-0 opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute h-[1.75px] w-5 rounded-full bg-current transition-all duration-300 ease-out ${
                menuOpen ? "translate-y-0 -rotate-45" : "translate-y-[5px]"
              }`}
            />
          </span>
        </button>
      </nav>

      {/* Mobile & Tablet Glassmorphic Dropdown Drawer + Backdrop Scrim */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.22 }}
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-12 z-40 bg-black/25 backdrop-blur-[2px] lg:hidden"
            />

            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{
                duration: prefersReduced ? 0 : 0.26,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-x-0 top-full z-50 border-b border-black/[0.08] bg-[#fbfbfd]/90 px-4 pb-5 pt-2 shadow-[0_18px_40px_rgba(0,0,0,0.12)] backdrop-blur-[24px] backdrop-saturate-[180%] lg:hidden"
            >
              <ul className="mx-auto flex max-w-[1100px] flex-col divide-y divide-black/[0.06]">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-[44px] items-center justify-between px-2 py-2.5 text-[15px] font-medium text-[#1d1d1f]/85 transition-colors hover:text-[#1d1d1f]"
                    >
                      <span>{item.label}</span>
                      <span className="text-[12px] text-[#1d1d1f]/35">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
