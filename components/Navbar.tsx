"use client";

const NAV_LINKS = [
  { label: "Katalog", href: "#katalog" },
  { label: "Kartu", href: "#kartu-mahjong" },
  { label: "Mekanisme", href: "#mekanisme" },
  { label: "HQQ", href: "#hqq" },
  { label: "Galeri", href: "#galeri" },
  { label: "Reservasi", href: "#reservasi" },
];

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/[0.08] bg-[#fbfbfd]/80 text-[#1d1d1f] backdrop-blur-xl backdrop-saturate-150">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-12 max-w-[1100px] items-center justify-between px-4 md:px-8"
      >
        <a
          href="#top"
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

        <ul className="hidden items-center gap-7 md:flex">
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

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 md:hidden">
            <a
              href="#katalog"
              className="text-[12px] text-[#1d1d1f]/80 hover:text-[#1d1d1f]"
            >
              Katalog
            </a>
            <a
              href="#reservasi"
              className="text-[12px] text-[#1d1d1f]/80 hover:text-[#1d1d1f]"
            >
              Reservasi
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
