"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const NAV_LINKS = [
  { label: "Beranda", href: "#top" },
  { label: "Produk", href: "#katalog" },
  { label: "Tentang Kami", href: "#hqq" },
  { label: "Galeri", href: "#galeri" },
];

export default function Navbar() {
  const [activeHref, setActiveHref] = useState("#top");
  const [overDark, setOverDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  // Track active section and detect if navbar/dropdown sits over a dark section
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.slice(1));
    const darkIds = ["kartu-mahjong"];

    const onScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = "#top";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = `#${id}`;
        }
      }
      setActiveHref(current);

      let darkHit = false;
      for (const id of darkIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 96 && rect.bottom >= 48) {
            darkHit = true;
            break;
          }
        }
      }
      setOverDark(darkHit);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-3 md:px-8 md:pt-4">
      <nav
        aria-label="Navigasi utama"
        className={`pointer-events-auto relative z-50 mx-auto flex h-14 max-w-[1060px] items-center justify-between rounded-full border px-5 backdrop-blur-2xl backdrop-saturate-[180%] transition-colors duration-300 md:h-16 md:px-8 ${overDark
          ? "border-white/[0.16] bg-[#161618]/65 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_34px_rgba(0,0,0,0.4)]"
          : "border-black/[0.1] bg-[#c8c5be]/65 text-[#1d1d1f] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_10px_34px_rgba(0,0,0,0.1)]"
          }`}
      >
        {/* Left: Logo + HQQ */}
        <a
          href="#top"
          onClick={() => {
            setActiveHref("#top");
            setMenuOpen(false);
          }}
          className={`flex items-center gap-2.5 font-sans text-[15px] font-semibold tracking-tight transition-opacity hover:opacity-75 ${overDark ? "text-white" : "text-[#1d1d1f]"
            }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hqq-logo.png"
            alt="Logo HQQ"
            className={`h-8 w-auto object-contain transition-all duration-300 md:h-9 ${overDark ? "brightness-0 invert" : "mix-blend-multiply"
              }`}
          />
          <span>HQQ</span>
        </a>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-2 md:flex lg:gap-3">
          {NAV_LINKS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setActiveHref(item.href)}
                  className={`relative inline-flex items-center rounded-full px-4 py-1.5 text-[13.5px] transition-colors ${overDark
                    ? isActive
                      ? "font-semibold text-[#FFF6E0]"
                      : "font-medium text-white/75 hover:text-white"
                    : isActive
                      ? "font-semibold text-[#4A3512]"
                      : "font-medium text-[#1d1d1f]/70 hover:text-[#1d1d1f]"
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{
                        duration: prefersReduced ? 0 : 0.35,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`absolute inset-0 rounded-full backdrop-blur-md ${overDark
                        ? "border border-[#E5C687]/45 bg-gradient-to-b from-[#E5C687]/32 via-[#C9A05C]/20 to-[#9A7432]/15 shadow-[inset_0_1px_0_rgba(255,243,214,0.45),0_4px_16px_rgba(201,160,92,0.22)]"
                        : "border border-[#C9A05C]/45 bg-gradient-to-b from-[#F5E3B8]/70 via-[#E5C687]/45 to-[#C9A05C]/28 shadow-[inset_0_1px_0_rgba(255,250,235,0.9),0_3px_12px_rgba(180,136,64,0.18)]"
                        }`}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="hidden w-12 md:block" aria-hidden="true" />

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className={`-mr-1 flex h-10 w-10 items-center justify-center rounded-full transition-colors md:hidden ${overDark
            ? "text-white hover:bg-white/10"
            : "text-[#1d1d1f] hover:bg-black/[0.05]"
            }`}
        >
          <span className="relative flex h-4 w-5 flex-col items-center justify-center">
            <span
              className={`absolute h-[1.75px] w-5 rounded-full bg-current transition-all duration-300 ease-out ${menuOpen ? "translate-y-0 rotate-45" : "-translate-y-[5px]"
                }`}
            />
            <span
              className={`absolute h-[1.75px] w-5 rounded-full bg-current transition-all duration-200 ease-out ${menuOpen ? "scale-x-0 opacity-0" : "opacity-100"
                }`}
            />
            <span
              className={`absolute h-[1.75px] w-5 rounded-full bg-current transition-all duration-300 ease-out ${menuOpen ? "translate-y-0 -rotate-45" : "translate-y-[5px]"
                }`}
            />
          </span>
        </button>
      </nav>

      {/* Mobile Floating Adaptive Glass Dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
              className="pointer-events-auto fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px] md:hidden"
            />

            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{
                duration: prefersReduced ? 0 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`pointer-events-auto relative z-50 mx-auto mt-2 max-w-[1060px] overflow-hidden rounded-3xl border p-3 backdrop-blur-2xl backdrop-saturate-[180%] transition-colors duration-300 md:hidden ${overDark
                ? "border-white/[0.16] bg-[#161618]/72 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_40px_rgba(0,0,0,0.45)]"
                : "border-black/[0.1] bg-[#c8c5be]/80 text-[#1d1d1f] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_18px_40px_rgba(0,0,0,0.14)]"
                }`}
            >
              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => {
                  const isActive = activeHref === item.href;
                  return (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={() => {
                          setActiveHref(item.href);
                          setMenuOpen(false);
                        }}
                        className={`flex min-h-[44px] items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] transition-colors ${overDark
                          ? isActive
                            ? "border border-[#E5C687]/40 bg-gradient-to-r from-[#E5C687]/25 to-[#C9A05C]/15 font-semibold text-[#FFF6E0] shadow-[inset_0_1px_0_rgba(255,243,214,0.3)]"
                            : "font-medium text-white/90 hover:bg-white/10"
                          : isActive
                            ? "border border-[#C9A05C]/40 bg-gradient-to-r from-[#F5E3B8]/65 to-[#E5C687]/35 font-semibold text-[#4A3512] shadow-[inset_0_1px_0_rgba(255,250,235,0.85)]"
                            : "font-medium text-[#1d1d1f]/85 hover:bg-black/[0.05]"
                          }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-[12px] opacity-45">↗</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
