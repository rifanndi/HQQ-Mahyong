"use client";

import { useState } from "react";

export default function SkeletonImage({
  src,
  alt,
  className = "",
  dark = false,
  eager = false,
  draggable,
}: {
  src: string;
  alt: string;
  className?: string;
  dark?: boolean;
  eager?: boolean;
  draggable?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!loaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            dark ? "skeleton-shimmer-dark" : "skeleton-shimmer"
          }`}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={draggable}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-opacity duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
