import React from "react";

export function LoadingScreen() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0C0B26] via-[#16153F] to-[#312E7D] text-white">
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#2287C8]/20 blur-3xl" />
      <div className="relative z-10 flex flex-col items-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/15 backdrop-blur-md">
          <img
            src="/logo-dark.webp"
            alt="Pack & Ship Courier"
            className="h-12 w-auto animate-pulse object-contain"
          />
        </div>
        <div className="mt-4 font-display text-base font-extrabold tracking-widest uppercase">
          Pack &amp; Ship
        </div>
        <div className="text-[10px] font-semibold tracking-[0.25em] text-[#FFD21F] uppercase">
          Admin Portal
        </div>
        <div className="mt-5 h-1 w-32 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#2287C8] to-[#FFD21F]" />
        </div>
      </div>
    </div>
  );
}
