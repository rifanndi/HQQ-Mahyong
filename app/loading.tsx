export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat halaman Songxia"
      className="min-h-screen bg-[#f5f5f7] px-4 pb-16 pt-4 md:px-8"
    >
      {/* Navbar Skeleton */}
      <div className="mx-auto flex h-14 max-w-[1060px] items-center justify-between rounded-full border border-black/[0.06] bg-white/70 px-6 md:h-16">
        <div className="skeleton-shimmer h-7 w-20 rounded-full" />
        <div className="hidden items-center gap-6 md:flex">
          <div className="skeleton-shimmer h-4 w-14 rounded-full" />
          <div className="skeleton-shimmer h-4 w-14 rounded-full" />
          <div className="skeleton-shimmer h-4 w-20 rounded-full" />
          <div className="skeleton-shimmer h-4 w-12 rounded-full" />
        </div>
        <div className="skeleton-shimmer h-8 w-8 rounded-full md:hidden" />
      </div>

      {/* Hero Skeleton */}
      <div className="mx-auto mt-14 flex max-w-[780px] flex-col items-center text-center md:mt-20">
        <div className="skeleton-shimmer h-11 w-72 rounded-2xl sm:w-96 md:h-14" />
        <div className="skeleton-shimmer mt-4 h-5 w-64 rounded-full sm:w-80" />
        <div className="mt-6 flex gap-3">
          <div className="skeleton-shimmer h-10 w-32 rounded-full" />
          <div className="skeleton-shimmer h-10 w-20 rounded-full" />
        </div>

        {/* Floating Mahjong Tiles Skeleton */}
        <div className="mt-14 grid grid-cols-3 gap-4 sm:grid-cols-5 md:mt-16 md:gap-6">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="skeleton-shimmer h-32 w-24 rounded-2xl md:h-40 md:w-28"
            />
          ))}
        </div>
      </div>

      {/* Product Grid Skeleton */}
      <div className="mx-auto mt-20 grid max-w-[1280px] grid-cols-1 gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="rounded-[26px] border border-black/[0.06] bg-white p-6"
          >
            <div className="skeleton-shimmer mx-auto h-7 w-48 rounded-xl" />
            <div className="skeleton-shimmer mx-auto mt-3 h-4 w-64 rounded-full" />
            <div className="skeleton-shimmer mt-8 aspect-[16/10] w-full rounded-2xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
