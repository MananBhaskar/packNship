import React from "react";

export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#0C0B26] text-white">
      <img
        src="/logo-dark.webp"
        alt="Pack & Ship Courier"
        className="h-14 w-auto animate-pulse object-contain"
      />
      <div className="mt-4 h-1 w-24 overflow-hidden rounded-full bg-white/15">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-[#FFD21F]" />
      </div>
    </div>
  );
}
