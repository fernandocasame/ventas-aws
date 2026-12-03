"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getTemplateByPath, RECEIPT_TEMPLATES } from "@/lib/templates";

const RECENTS_KEY = "receipt_studio_recents_v1";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  const isAuthPage = pathname === "/";
  const isDashboardPage = pathname === "/dashboard";
  const currentTemplate = getTemplateByPath(pathname);

  // Record recently opened template
  useEffect(() => {
    if (!currentTemplate) return;
    try {
      const raw = window.localStorage.getItem(RECENTS_KEY);
      const prev: string[] = raw ? JSON.parse(raw) : [];
      const next = [
        currentTemplate.id,
        ...prev.filter((id) => id !== currentTemplate.id),
      ].slice(0, 6);
      window.localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, [currentTemplate]);

  // Close template switcher on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(event.target as Node)
      ) {
        setSwitcherOpen(false);
      }
    };
    if (switcherOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [switcherOpen]);

  if (isAuthPage || isDashboardPage) {
    return <>{children}</>;
  }

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    window.location.reload();
  };

  return (
    <div className="receipt-editor-shell min-h-screen bg-[#F0F4F9] flex flex-col">
      {/* Google Docs-style sticky Editor Top Bar */}
      <header className="no-print sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-[#DADCE0] px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/dashboard"
            title="Volver al panel principal"
            className="inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-sm font-medium text-[#444746] hover:bg-[#EDF2FA] hover:text-[#1F1F1F] transition-colors shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <span className="hidden sm:inline">Panel</span>
          </Link>

          <div className="h-6 w-px bg-[#DADCE0] hidden sm:block" />

          {/* Current Template Selector (Google Docs title + quick switch) */}
          <div className="relative min-w-0" ref={switcherRef}>
            <button
              type="button"
              onClick={() => setSwitcherOpen((o) => !o)}
              className="flex items-center gap-2.5 py-1.5 pl-2 pr-3 rounded-xl hover:bg-[#F1F3F4] transition-colors text-left max-w-full"
            >
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                style={{
                  backgroundColor: currentTemplate?.tintBg ?? "#E8F0FE",
                  color: currentTemplate?.tintText ?? "#174EA6",
                }}
              >
                {currentTemplate?.monogram ?? "DC"}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-medium text-[#1F1F1F] truncate">
                    {currentTemplate?.name ?? "Editor de Plantilla"}
                  </span>
                  {currentTemplate && (
                    <span
                      className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium"
                      style={{
                        backgroundColor: currentTemplate.tintBg,
                        color: currentTemplate.tintText,
                      }}
                    >
                      {currentTemplate.kindLabel}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#5F6368] hidden sm:block truncate">
                  Edición directa · Haz clic en cualquier campo para modificarlo
                </p>
              </div>
              <svg
                viewBox="0 0 24 24"
                className={`w-4 h-4 text-[#5F6368] shrink-0 transition-transform ${
                  switcherOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {switcherOpen && (
              <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-[0_8px_28px_rgba(60,64,67,0.18)] border border-[#DADCE0] py-2 z-50 max-h-[70vh] overflow-y-auto">
                <div className="px-3.5 py-2 border-b border-[#F1F3F4] flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                    Cambiar plantilla
                  </span>
                  <span className="text-[11px] text-[#5F6368]">
                    {RECEIPT_TEMPLATES.length} disponibles
                  </span>
                </div>
                <div className="p-1.5 space-y-0.5">
                  {RECEIPT_TEMPLATES.map((tpl) => {
                    const active = tpl.href === pathname;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setSwitcherOpen(false);
                          router.push(tpl.href);
                        }}
                        className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-colors ${
                          active
                            ? "bg-[#C2E7FF]/60 text-[#001D35]"
                            : "hover:bg-[#F1F3F4] text-[#1F1F1F]"
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0"
                          style={{
                            backgroundColor: tpl.tintBg,
                            color: tpl.tintText,
                          }}
                        >
                          {tpl.monogram}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">
                            {tpl.name}
                          </div>
                          <div className="text-[11px] text-[#5F6368] truncate">
                            {tpl.categoryLabel} · {tpl.kindLabel}
                          </div>
                        </div>
                        {active && (
                          <svg
                            viewBox="0 0 24 24"
                            className="w-4 h-4 text-[#1A73E8] shrink-0"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            title="Restablecer valores originales"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-sm font-medium text-[#444746] hover:bg-[#EDF2FA] hover:text-[#1F1F1F] transition-colors cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span className="hidden md:inline">Restablecer</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full text-sm font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] active:bg-[#1557B0] shadow-[0_1px_2px_rgba(26,115,232,0.3)] hover:shadow-[0_2px_6px_rgba(26,115,232,0.35)] transition-all cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9V2h12v7" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect width="12" height="8" x="6" y="14" />
            </svg>
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </header>

      {/* Google Docs-style elevated paper canvas */}
      <div className="flex-1 py-6 sm:py-8 px-3 sm:px-6 print:p-0">
        <div className="receipt-canvas max-w-5xl mx-auto bg-white rounded-2xl border border-[#DADCE0] shadow-[0_1px_3px_rgba(60,64,67,0.12),0_4px_16px_rgba(60,64,67,0.06)] overflow-x-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
