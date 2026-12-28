import React from "react";

export default function Loading() {
  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Header Skeleton */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="h-3 w-40 animate-pulse rounded-full bg-[#E4E7F0]" />
          <div className="h-7 w-64 animate-pulse rounded-full bg-[#E4E7F0]" />
        </div>
        <div className="h-9 w-32 animate-pulse rounded-full bg-[#E4E7F0]" />
      </div>

      {/* KPI / Card Skeletons */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-[24px] border border-[#E4E7F0] bg-white p-5"
          >
            <div className="h-3 w-24 rounded-full bg-[#F4F6FA]" />
            <div className="mt-4 h-6 w-20 rounded-full bg-[#E4E7F0]" />
          </div>
        ))}
      </div>

      {/* Table Skeleton */}
      <div className="rounded-[24px] border border-[#E4E7F0] bg-white p-6">
        <div className="mb-4 h-5 w-40 animate-pulse rounded-full bg-[#E4E7F0]" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((r) => (
            <div
              key={r}
              className="h-10 w-full animate-pulse rounded-xl bg-[#F4F6FA]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
