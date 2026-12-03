import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
}

export function BrandLogo({ size = "md", showSubtitle = false }: BrandLogoProps) {
  const iconDims =
    size === "sm" ? "w-8 h-8" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const titleSize =
    size === "sm"
      ? "text-[17px]"
      : size === "lg"
      ? "text-[22px]"
      : "text-[19px]";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconDims} rounded-xl bg-white border border-[#E1E3E1] shadow-[0_1px_2px_rgba(60,64,67,0.12)] flex items-center justify-center shrink-0`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="w-[70%] h-[70%]"
          aria-hidden="true"
        >
          {/* Google Workspace 4-color document emblem */}
          <rect x="6" y="4" width="16" height="28" rx="3.5" fill="#4285F4" />
          <path
            d="M22 4H26.5C28.433 4 30 5.567 30 7.5V12H22V4Z"
            fill="#EA4335"
          />
          <rect x="22" y="12" width="8" height="10" fill="#FBBC05" />
          <path
            d="M22 22H30V28.5C30 30.433 28.433 32 26.5 32H22V22Z"
            fill="#34A853"
          />
          <rect x="10" y="11" width="9" height="2.4" rx="1.2" fill="#FFFFFF" />
          <rect x="10" y="16.5" width="9" height="2.4" rx="1.2" fill="#FFFFFF" />
          <rect x="10" y="22" width="6.5" height="2.4" rx="1.2" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`${titleSize} font-medium tracking-[-0.02em] text-[#1F1F1F] flex items-baseline gap-1`}>
          <span className="font-semibold text-[#1F1F1F]">Receipt</span>
          <span className="font-normal text-[#5F6368]">Studio</span>
        </div>
        {showSubtitle && (
          <p className="text-[11px] font-medium text-[#5F6368] tracking-wide uppercase">
            Workspace Suite
          </p>
        )}
      </div>
    </div>
  );
}
