export default function Footer() {
  return (
    <footer className="border-t border-black/[0.08] bg-[#f5f5f7] px-6 py-10 text-[#6e6e73] md:px-12 lg:px-16">
      <div className="mx-auto max-w-[1280px]">
        <p className="border-b border-black/[0.08] pb-6 text-[12px] leading-[1.6]">
          Harga dan estimasi kalibrasi dapat berubah sesuai spesifikasi material
          kayu dan kain yang dipilih. Layanan konsultasi privat tersedia di
          Jakarta, Surabaya, dan secara virtual.
        </p>

        <div className="flex flex-col items-start justify-between gap-4 pt-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hqq-logo.png"
              alt="Logo HQQ"
              className="h-7 w-auto object-contain mix-blend-multiply"
            />
            <span className="font-sans text-[14px] font-semibold text-[#1d1d1f]">
              HQQ
            </span>
            <span className="text-[12px]">
              © {new Date().getFullYear()} Copyright by HQQ Indonesia · Powered
              by{" "}
              <a
                href="https://nxasolution.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1d1d1f]/80 underline-offset-2 hover:text-[#1d1d1f] hover:underline"
              >
                nxasolution.com
              </a>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[12px]">
            <a href="#katalog" className="hover:text-[#1d1d1f]">
              Katalog
            </a>
            <a href="#kartu-mahjong" className="hover:text-[#1d1d1f]">
              Kartu
            </a>
            <a href="#mekanisme" className="hover:text-[#1d1d1f]">
              Mekanisme
            </a>
            <a href="#reservasi" className="hover:text-[#1d1d1f]">
              Reservasi
            </a>
            <a href="#galeri" className="hover:text-[#1d1d1f]">
              Galeri
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
