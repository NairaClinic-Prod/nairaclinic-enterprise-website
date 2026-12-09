"use client";

import Image from "next/image";

// the NairaClinic logo filling with colour over a blurred page; overlay covers whatever is on screen
export function BrandLoader({ label = "Loading", overlay = true, size = 88 }: { label?: string; overlay?: boolean; size?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        overlay
          ? "nc-loader-overlay fixed inset-0 z-[90] grid place-items-center bg-background/40 backdrop-blur-md"
          : "grid w-full place-items-center py-14"
      }
    >
      <div className="flex flex-col items-center gap-4">
        <span className="relative block" style={{ width: size, height: size }}>
          <Image src="/icon.png" alt="" width={size} height={size} priority className="nc-loader-mono absolute inset-0 size-full" />
          <Image src="/icon.png" alt="" width={size} height={size} priority className="nc-loader-color absolute inset-0 size-full" />
        </span>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}
