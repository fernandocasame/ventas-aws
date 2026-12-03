"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import {
  DocumentKind,
  RECEIPT_TEMPLATES,
  ReceiptTemplate,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
} from "@/lib/templates";

const FAVORITES_KEY = "receipt_studio_favorites_v1";
const RECENTS_KEY = "receipt_studio_recents_v1";
const USER_STORAGE_KEY = "receipt_studio_user_v1";

type NavSection = "all" | "recents" | "favorites" | TemplateCategory;
type ViewMode = "grid" | "list";
type SortBy = "name" | "category" | "kind";

interface UserProfile {
  name: string;
  email: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [activeNav, setActiveNav] = useState<NavSection>("all");
  const [kindFilter, setKindFilter] = useState<"all" | DocumentKind>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<SortBy>("name");

  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile>({
    name: "Administrador",
    email: "admin@receiptstudio.app",
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopNewMenuRef = useRef<HTMLDivElement>(null);
  const mobileNewMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const helpMenuRef = useRef<HTMLDivElement>(null);

  // Hydrate persisted state from localStorage
  useEffect(() => {
    try {
      const favRaw = window.localStorage.getItem(FAVORITES_KEY);
      if (favRaw) setFavorites(JSON.parse(favRaw));
      else setFavorites(["amazon", "apple", "shein"]);

      const recRaw = window.localStorage.getItem(RECENTS_KEY);
      if (recRaw) setRecents(JSON.parse(recRaw));

      const userRaw = window.localStorage.getItem(USER_STORAGE_KEY);
      if (userRaw) {
        const parsed = JSON.parse(userRaw);
        if (parsed?.email) {
          setUser({
            name: parsed.name || "Usuario",
            email: parsed.email,
          });
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Keyboard shortcut "/" to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setNewMenuOpen(false);
        setProfileMenuOpen(false);
        setHelpOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideDesktopNew = desktopNewMenuRef.current?.contains(target);
      const insideMobileNew = mobileNewMenuRef.current?.contains(target);
      if (!insideDesktopNew && !insideMobileNew) {
        setNewMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
      if (helpMenuRef.current && !helpMenuRef.current.contains(target)) {
        setHelpOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleSignOut = () => {
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore
    }
    router.push("/");
  };

  const receiptCount = useMemo(
    () => RECEIPT_TEMPLATES.filter((t) => t.kind === "receipt").length,
    []
  );
  const invoiceCount = useMemo(
    () => RECEIPT_TEMPLATES.filter((t) => t.kind === "invoice").length,
    []
  );

  const quickAccessTemplates = useMemo(() => {
    if (recents.length > 0) {
      return recents
        .map((id) => RECEIPT_TEMPLATES.find((t) => t.id === id))
        .filter((t): t is ReceiptTemplate => Boolean(t))
        .slice(0, 4);
    }
    return RECEIPT_TEMPLATES.filter((t) => t.popular).slice(0, 4);
  }, [recents]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = RECEIPT_TEMPLATES.filter((tpl) => {
      if (activeNav === "favorites" && !favorites.includes(tpl.id)) {
        return false;
      }
      if (activeNav === "recents" && !recents.includes(tpl.id)) {
        return false;
      }
      if (
        activeNav !== "all" &&
        activeNav !== "favorites" &&
        activeNav !== "recents" &&
        tpl.category !== activeNav
      ) {
        return false;
      }
      if (kindFilter !== "all" && tpl.kind !== kindFilter) {
        return false;
      }
      if (q) {
        const haystack = [
          tpl.name,
          tpl.shortName,
          tpl.categoryLabel,
          tpl.kindLabel,
          tpl.description,
          ...tpl.tags,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (activeNav === "recents") {
        return recents.indexOf(a.id) - recents.indexOf(b.id);
      }
      if (sortBy === "category") {
        return (
          a.categoryLabel.localeCompare(b.categoryLabel) ||
          a.name.localeCompare(b.name)
        );
      }
      if (sortBy === "kind") {
        return (
          a.kindLabel.localeCompare(b.kindLabel) ||
          a.name.localeCompare(b.name)
        );
      }
      return a.name.localeCompare(b.name);
    });
  }, [activeNav, kindFilter, searchQuery, favorites, recents, sortBy]);

  const currentSectionTitle = useMemo(() => {
    if (activeNav === "all") return "Todas las plantillas";
    if (activeNav === "favorites") return "Plantillas destacadas";
    if (activeNav === "recents") return "Editadas recientemente";
    return (
      TEMPLATE_CATEGORIES.find((c) => c.id === activeNav)?.label ?? "Plantillas"
    );
  }, [activeNav]);

  const userInitial = (user.name || user.email || "U").charAt(0).toUpperCase();

  const clearAllFilters = () => {
    setActiveNav("all");
    setKindFilter("all");
    setSearchQuery("");
  };

  const renderSidebarNav = (
    menuRef: React.RefObject<HTMLDivElement | null>,
    onSelect?: () => void
  ) => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Google Drive-style Elevated "+ Nuevo" FAB */}
        <div className="relative mb-5" ref={menuRef}>
          <button
            type="button"
            onClick={() => setNewMenuOpen((o) => !o)}
            className="inline-flex items-center gap-3 h-14 pl-4 pr-6 rounded-2xl bg-white hover:bg-[#EDF2FA] text-[#1F1F1F] text-sm font-medium shadow-[0_1px_2px_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] hover:shadow-[0_2px_6px_rgba(60,64,67,0.28)] transition-all cursor-pointer"
          >
            {/* Iconic 4-color Google Plus Icon */}
            <svg viewBox="0 0 36 36" className="w-6 h-6 shrink-0" aria-hidden="true">
              <path fill="#34A853" d="M16 16v14h4V20z" />
              <path fill="#4285F4" d="M30 16H20l-4 4h14z" />
              <path fill="#FBBC05" d="M6 16v4h10l4-4z" />
              <path fill="#EA4335" d="M20 16V6h-4v14z" />
            </svg>
            <span>Nuevo documento</span>
          </button>

          {newMenuOpen && (
            <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-[0_8px_28px_rgba(60,64,67,0.2)] border border-[#DADCE0] py-2 z-50">
              <div className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                Acceso rápido
              </div>
              <div className="p-1 max-h-72 overflow-y-auto">
                {RECEIPT_TEMPLATES.map((tpl) => (
                  <Link
                    key={tpl.id}
                    href={tpl.href}
                    onClick={() => {
                      setNewMenuOpen(false);
                      onSelect?.();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F1F3F4] transition-colors"
                  >
                    <span
                      className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{
                        backgroundColor: tpl.tintBg,
                        color: tpl.tintText,
                      }}
                    >
                      {tpl.monogram}
                    </span>
                    <span className="text-sm text-[#1F1F1F] truncate flex-1">
                      {tpl.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Primary Nav */}
        <nav aria-label="Navegación principal" className="space-y-1">
          <SidebarItem
            active={activeNav === "all"}
            label="Panel general"
            badge={RECEIPT_TEMPLATES.length}
            onClick={() => {
              setActiveNav("all");
              onSelect?.();
            }}
            icon={
              <svg
                viewBox="0 0 24 24"
                className="w-[18px] h-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect width="7" height="7" x="3" y="3" rx="1.5" />
                <rect width="7" height="7" x="14" y="3" rx="1.5" />
                <rect width="7" height="7" x="14" y="14" rx="1.5" />
                <rect width="7" height="7" x="3" y="14" rx="1.5" />
              </svg>
            }
          />

          <SidebarItem
            active={activeNav === "recents"}
            label="Recientes"
            badge={recents.length || undefined}
            onClick={() => {
              setActiveNav("recents");
              onSelect?.();
            }}
            icon={
              <svg
                viewBox="0 0 24 24"
                className="w-[18px] h-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            }
          />

          <SidebarItem
            active={activeNav === "favorites"}
            label="Destacados"
            badge={favorites.length || undefined}
            onClick={() => {
              setActiveNav("favorites");
              onSelect?.();
            }}
            icon={
              <svg
                viewBox="0 0 24 24"
                className="w-[18px] h-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            }
          />
        </nav>

        {/* Categories Section */}
        <div className="mt-6 pt-5 border-t border-[#E1E3E1]">
          <p className="px-3.5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
            Categorías
          </p>
          <div className="space-y-1">
            {TEMPLATE_CATEGORIES.filter((c) => c.id !== "all").map((cat) => {
              const count = RECEIPT_TEMPLATES.filter(
                (t) => t.category === cat.id
              ).length;
              return (
                <SidebarItem
                  key={cat.id}
                  active={activeNav === cat.id}
                  label={cat.label}
                  badge={count}
                  onClick={() => {
                    setActiveNav(cat.id as TemplateCategory);
                    onSelect?.();
                  }}
                  icon={
                    <svg
                      viewBox="0 0 24 24"
                      className="w-[18px] h-[18px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                    </svg>
                  }
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Workspace Status Card (Google Drive storage style) */}
      <div className="mt-6 p-4 rounded-2xl bg-[#EDF2FA]/80 border border-[#E1E3E1]/80">
        <div className="flex items-center gap-2 text-xs font-medium text-[#1F1F1F]">
          <span className="w-2 h-2 rounded-full bg-[#34A853]" />
          <span>Sistema operativo</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#DADCE0] overflow-hidden">
          <div className="h-full w-full bg-[#1A73E8] rounded-full" />
        </div>
        <p className="mt-2 text-[11px] text-[#5F6368] leading-relaxed">
          {RECEIPT_TEMPLATES.length} de {RECEIPT_TEMPLATES.length} plantillas
          listas para edición y exportación PDF.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFD] flex flex-col text-[#1F1F1F]">
      {/* Google Workspace Top Application Bar */}
      <header className="sticky top-0 z-30 h-16 bg-[#F8FAFD] px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: Menu Toggle + Brand */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setMobileDrawerOpen((o) => !o);
              } else {
                setSidebarOpen((o) => !o);
              }
            }}
            aria-label="Alternar menú lateral"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#444746] hover:bg-[#E9EEF6] transition-colors cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          </button>

          <Link
            href="/dashboard"
            onClick={clearAllFilters}
            className="rounded-xl px-1 py-1 hover:bg-[#E9EEF6]/60 transition-colors"
          >
            <BrandLogo size="md" />
          </Link>
        </div>

        {/* Center: Iconic Google Pill Search Bar */}
        <div className="flex-1 max-w-2xl mx-1 sm:mx-4">
          <div className="group flex items-center h-11 rounded-full bg-[#E9EEF6] focus-within:bg-white focus-within:shadow-[0_1px_6px_rgba(32,33,36,0.2)] border border-transparent focus-within:border-[#DADCE0] px-3.5 transition-all">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#444746] shrink-0 mr-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar plantillas, tiendas o facturas..."
              className="w-full bg-transparent text-sm text-[#1F1F1F] placeholder-[#5F6368] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Limpiar búsqueda"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#DADCE0]/60 transition-colors cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-medium text-[#5F6368] bg-white/70 border border-[#DADCE0] rounded-md">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Right: View Switcher, Help, User Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Segmented View Toggle */}
          <div
            className="hidden sm:inline-flex items-center rounded-full border border-[#DADCE0] bg-white p-0.5"
            role="group"
            aria-label="Cambiar vista"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Vista de cuadrícula"
              className={`inline-flex items-center justify-center h-8 w-9 rounded-full transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#C2E7FF] text-[#001D35]"
                  : "text-[#444746] hover:bg-[#F1F3F4]"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect width="7" height="7" x="3" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="14" rx="1" />
                <rect width="7" height="7" x="3" y="14" rx="1" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="Vista de lista"
              className={`inline-flex items-center justify-center h-8 w-9 rounded-full transition-colors cursor-pointer ${
                viewMode === "list"
                  ? "bg-[#C2E7FF] text-[#001D35]"
                  : "text-[#444746] hover:bg-[#F1F3F4]"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M8 6h13" />
                <path d="M8 12h13" />
                <path d="M8 18h13" />
                <path d="M3 6h.01" />
                <path d="M3 12h.01" />
                <path d="M3 18h.01" />
              </svg>
            </button>
          </div>

          {/* Help Popover */}
          <div className="relative" ref={helpMenuRef}>
            <button
              type="button"
              onClick={() => setHelpOpen((o) => !o)}
              aria-label="Ayuda rápida"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#444746] hover:bg-[#E9EEF6] transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
            </button>

            {helpOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-[0_8px_28px_rgba(60,64,67,0.18)] border border-[#DADCE0] p-4 z-50">
                <h3 className="text-sm font-semibold text-[#1F1F1F]">
                  Guía rápida de Receipt Studio
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs text-[#444746] leading-relaxed">
                  <li className="flex gap-2">
                    <span className="font-semibold text-[#1A73E8]">1.</span>
                    <span>
                      Selecciona cualquier tienda o factura desde el panel.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold text-[#1A73E8]">2.</span>
                    <span>
                      Haz clic directamente sobre textos, precios o cantidades
                      para editarlos en vivo.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold text-[#1A73E8]">3.</span>
                    <span>
                      Pulsa <strong>Imprimir / PDF</strong> en la barra superior
                      para guardar el documento limpio.
                    </span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Profile Avatar + Menu */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((o) => !o)}
              aria-label="Cuenta de usuario"
              className="w-9 h-9 rounded-full bg-[#1A73E8] text-white text-sm font-medium flex items-center justify-center ring-2 ring-transparent hover:ring-[#C2E7FF] transition-all cursor-pointer"
            >
              {userInitial}
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-[#E9EEF6] rounded-[24px] shadow-[0_8px_28px_rgba(60,64,67,0.2)] border border-[#DADCE0] p-3 z-50">
                <div className="bg-white rounded-2xl p-4 text-center">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#1A73E8] text-white text-xl font-medium flex items-center justify-center">
                    {userInitial}
                  </div>
                  <p className="mt-3 text-base font-medium text-[#1F1F1F] truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#5F6368] truncate">
                    {user.email}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F0FE] text-[#174EA6] text-[11px] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1A73E8]" />
                    Sesión activa
                  </span>
                </div>

                <div className="mt-2.5 flex justify-center">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-full bg-white hover:bg-[#F8FAFD] border border-[#DADCE0] text-sm font-medium text-[#1F1F1F] transition-colors cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 text-[#5F6368]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" x2="9" y1="12" y2="12" />
                    </svg>
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1F1F1F]/40 backdrop-blur-[1px]"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#F8FAFD] h-full p-4 shadow-2xl overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between mb-5 px-1">
              <BrandLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Cerrar menú"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#E9EEF6]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1">
              {renderSidebarNav(mobileNewMenuRef, () =>
                setMobileDrawerOpen(false)
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Workspace Body: Left Sidebar + Elevated White Workspace Sheet */}
      <div className="flex-1 flex min-h-0">
        {/* Desktop Sidebar */}
        {sidebarOpen && (
          <aside className="hidden lg:block w-64 shrink-0 px-3 pt-2 pb-5">
            <div className="sticky top-20 h-[calc(100vh-6rem)] overflow-y-auto pr-1">
              {renderSidebarNav(desktopNewMenuRef)}
            </div>
          </aside>
        )}

        {/* Main Workspace Surface (Google Drive Signature White Sheet) */}
        <main className="flex-1 min-w-0 bg-white lg:rounded-[24px] lg:mr-4 lg:mb-4 border-t lg:border border-[#E1E3E1] p-5 sm:p-7 lg:p-8">
          <div className="max-w-[1260px] mx-auto space-y-7">
            {/* Hero Greeting Banner */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#1A73E8]">
                  Espacio de trabajo
                </p>
                <h1 className="mt-1 text-2xl sm:text-[28px] font-normal tracking-[-0.02em] text-[#1F1F1F]">
                  Hola, <span className="font-medium">{user.name}</span>
                </h1>
                <p className="mt-1 text-sm text-[#5F6368]">
                  Administra tus plantillas de recibos y facturas, edita en vivo
                  y exporta en formato PDF profesional.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  href={quickAccessTemplates[0]?.href ?? "/amazon"}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] text-white text-sm font-medium shadow-[0_1px_2px_rgba(26,115,232,0.3)] transition-all"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M12 5v14" />
                    <path d="M5 12h14" />
                  </svg>
                  <span>Crear rápido</span>
                </Link>
              </div>
            </div>

            {/* KPI Summary Cards */}
            <section
              aria-label="Resumen del sistema"
              className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
            >
              <MetricCard
                label="Plantillas totales"
                value={RECEIPT_TEMPLATES.length}
                sublabel="4 categorías activas"
                accentBg="#E8F0FE"
                accentColor="#1A73E8"
                onClick={() => {
                  setActiveNav("all");
                  setKindFilter("all");
                }}
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                }
              />

              <MetricCard
                label="Recibos de compra"
                value={receiptCount}
                sublabel="Tiendas y marketplaces"
                accentBg="#E6F4EA"
                accentColor="#188038"
                onClick={() => {
                  setActiveNav("all");
                  setKindFilter("receipt");
                }}
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
                    <path d="M8 7h8" />
                    <path d="M8 11h8" />
                    <path d="M8 15h5" />
                  </svg>
                }
              />

              <MetricCard
                label="Facturas (Invoice)"
                value={invoiceCount}
                sublabel="Formato comercial"
                accentBg="#FEF7E0"
                accentColor="#B06000"
                onClick={() => {
                  setActiveNav("all");
                  setKindFilter("invoice");
                }}
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect width="18" height="14" x="3" y="5" rx="2" />
                    <path d="M3 10h18" />
                    <path d="M7 15h4" />
                  </svg>
                }
              />

              <MetricCard
                label="Destacados"
                value={favorites.length}
                sublabel={
                  recents.length > 0
                    ? `${recents.length} recientes`
                    : "Marca tus favoritos"
                }
                accentBg="#FCE8E6"
                accentColor="#C5221F"
                onClick={() => {
                  setActiveNav("favorites");
                  setKindFilter("all");
                }}
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                }
              />
            </section>

            {/* Quick Access / Suggested Row (shown on main overview when not searching) */}
            {activeNav === "all" && !searchQuery && kindFilter === "all" && (
              <section aria-label="Acceso rápido">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-medium text-[#444746]">
                    {recents.length > 0
                      ? "Continuar editando"
                      : "Sugeridas para ti"}
                  </h2>
                  {recents.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveNav("recents")}
                      className="text-xs font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Ver recientes
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                  {quickAccessTemplates.map((tpl) => (
                    <Link
                      key={tpl.id}
                      href={tpl.href}
                      className="group flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFD] hover:bg-[#EDF2FA] border border-[#E1E3E1]/90 transition-all"
                    >
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                        style={{
                          backgroundColor: tpl.tintBg,
                          color: tpl.tintText,
                        }}
                      >
                        {tpl.monogram}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#1F1F1F] truncate group-hover:text-[#1A73E8] transition-colors">
                          {tpl.name}
                        </p>
                        <p className="text-xs text-[#5F6368] truncate">
                          {tpl.categoryLabel} · {tpl.kindLabel}
                        </p>
                      </div>
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4 h-4 text-[#5F6368] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Main Template Directory Section */}
            <section aria-label="Directorio de plantillas">
              {/* Filter Chips & Sort Controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#E1E3E1]">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-medium text-[#1F1F1F] mr-2">
                    {currentSectionTitle}
                  </h2>

                  <FilterChip
                    active={kindFilter === "all"}
                    label="Todos"
                    onClick={() => setKindFilter("all")}
                  />
                  <FilterChip
                    active={kindFilter === "receipt"}
                    label="Recibos"
                    onClick={() => setKindFilter("receipt")}
                  />
                  <FilterChip
                    active={kindFilter === "invoice"}
                    label="Facturas"
                    onClick={() => setKindFilter("invoice")}
                  />

                  {activeNav !== "all" && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-medium text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors cursor-pointer"
                    >
                      <span>Ver todas</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3">
                  <span className="text-xs text-[#5F6368]">
                    {filteredTemplates.length}{" "}
                    {filteredTemplates.length === 1
                      ? "plantilla"
                      : "plantillas"}
                  </span>

                  <div className="inline-flex items-center gap-1.5">
                    <label
                      htmlFor="sort-select"
                      className="text-xs text-[#5F6368]"
                    >
                      Ordenar:
                    </label>
                    <select
                      id="sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortBy)}
                      className="h-8 pl-2.5 pr-7 rounded-lg border border-[#DADCE0] bg-white text-xs font-medium text-[#1F1F1F] hover:bg-[#F8FAFD] focus:outline-none focus:border-[#1A73E8] cursor-pointer"
                    >
                      <option value="name">Nombre (A–Z)</option>
                      <option value="category">Categoría</option>
                      <option value="kind">Tipo</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Results: Empty / Grid / List */}
              {filteredTemplates.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#F0F4F9] text-[#5F6368] flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-7 h-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  </div>
                  <h3 className="mt-4 text-base font-medium text-[#1F1F1F]">
                    No se encontraron plantillas
                  </h3>
                  <p className="mt-1 text-sm text-[#5F6368] max-w-sm mx-auto">
                    {activeNav === "recents"
                      ? "Aún no has abierto ninguna plantilla en esta sesión. Abre cualquiera desde el panel general."
                      : "Prueba ajustando tu búsqueda o cambiando los filtros activos."}
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-5 inline-flex items-center gap-2 h-9 px-5 rounded-full bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#174EA6] text-sm font-medium transition-colors cursor-pointer"
                  >
                    Mostrar todas las plantillas
                  </button>
                </div>
              ) : viewMode === "grid" ? (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredTemplates.map((tpl) => {
                    const isStarred = favorites.includes(tpl.id);
                    return (
                      <Link
                        key={tpl.id}
                        href={tpl.href}
                        className="group flex flex-col rounded-2xl border border-[#E1E3E1] bg-white hover:border-[#C2D7F8] hover:shadow-[0_4px_16px_rgba(60,64,67,0.12)] transition-all duration-200 overflow-hidden"
                      >
                        {/* Stylized Mini-Document Visual Preview Header */}
                        <div
                          className="relative h-32 px-4 pt-3.5 pb-0 flex flex-col justify-between overflow-hidden"
                          style={{ backgroundColor: tpl.tintBg }}
                        >
                          <div className="flex items-center justify-between relative z-10">
                            <span
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/90 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                              style={{ color: tpl.tintText }}
                            >
                              {tpl.kindLabel}
                            </span>

                            <button
                              type="button"
                              onClick={(e) => toggleFavorite(tpl.id, e)}
                              aria-label={
                                isStarred
                                  ? `Quitar ${tpl.name} de destacados`
                                  : `Agregar ${tpl.name} a destacados`
                              }
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                                isStarred
                                  ? "bg-white text-[#F9AB00] shadow-xs"
                                  : "bg-white/70 text-[#5F6368] hover:bg-white hover:text-[#1F1F1F]"
                              }`}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                className="w-4 h-4"
                                fill={isStarred ? "currentColor" : "none"}
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                            </button>
                          </div>

                          {/* Miniature Document Sheet Illustration */}
                          <div className="mx-auto w-[78%] bg-white rounded-t-xl border border-b-0 border-black/[0.06] shadow-[0_-2px_10px_rgba(0,0,0,0.04)] px-3.5 pt-3 pb-2.5 translate-y-1 group-hover:translate-y-0 transition-transform duration-200">
                            <div className="flex items-center justify-between mb-2">
                              <span
                                className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[10px] font-bold text-white"
                                style={{ backgroundColor: tpl.brandColor }}
                              >
                                {tpl.monogram}
                              </span>
                              <span className="h-1.5 w-12 rounded-full bg-[#E1E3E1]" />
                            </div>
                            <div className="space-y-1.5">
                              <div className="h-1.5 w-full rounded-full bg-[#EDF2FA]" />
                              <div className="h-1.5 w-4/5 rounded-full bg-[#EDF2FA]" />
                              <div className="flex justify-between pt-1">
                                <span className="h-1.5 w-10 rounded-full bg-[#DADCE0]" />
                                <span
                                  className="h-1.5 w-8 rounded-full opacity-75"
                                  style={{ backgroundColor: tpl.brandColor }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="flex-1 p-4 flex flex-col justify-between">
                          <div>
                            <h3 className="text-[15px] font-medium text-[#1F1F1F] group-hover:text-[#1A73E8] transition-colors">
                              {tpl.name}
                            </h3>
                            <p className="mt-1 text-xs text-[#5F6368] leading-relaxed line-clamp-2">
                              {tpl.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#F1F3F4] flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5F6368]">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: tpl.brandColor }}
                              />
                              {tpl.categoryLabel}
                            </span>

                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1A73E8]">
                              <span>Abrir</span>
                              <svg
                                viewBox="0 0 24 24"
                                className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                              >
                                <path d="M5 12h14" />
                                <path d="m12 5 7 7-7 7" />
                              </svg>
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                /* Google Drive-style List View Table */
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E1E3E1] text-xs font-medium text-[#5F6368]">
                        <th className="py-3 pl-3 pr-4">Plantilla</th>
                        <th className="py-3 px-4 hidden sm:table-cell">Tipo</th>
                        <th className="py-3 px-4 hidden md:table-cell">
                          Categoría
                        </th>
                        <th className="py-3 pl-4 pr-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F3F4]">
                      {filteredTemplates.map((tpl) => {
                        const isStarred = favorites.includes(tpl.id);
                        return (
                          <tr
                            key={tpl.id}
                            className="group hover:bg-[#F8FAFD] transition-colors"
                          >
                            <td className="py-3 pl-3 pr-4">
                              <Link
                                href={tpl.href}
                                className="flex items-center gap-3"
                              >
                                <span
                                  className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
                                  style={{
                                    backgroundColor: tpl.tintBg,
                                    color: tpl.tintText,
                                  }}
                                >
                                  {tpl.monogram}
                                </span>
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-[#1F1F1F] group-hover:text-[#1A73E8] transition-colors">
                                    {tpl.name}
                                  </div>
                                  <div className="text-xs text-[#5F6368] truncate max-w-md">
                                    {tpl.description}
                                  </div>
                                </div>
                              </Link>
                            </td>

                            <td className="py-3 px-4 hidden sm:table-cell">
                              <span
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                                style={{
                                  backgroundColor: tpl.tintBg,
                                  color: tpl.tintText,
                                }}
                              >
                                {tpl.kindLabel}
                              </span>
                            </td>

                            <td className="py-3 px-4 hidden md:table-cell">
                              <span className="inline-flex items-center gap-2 text-xs text-[#444746]">
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: tpl.brandColor }}
                                />
                                {tpl.categoryLabel}
                              </span>
                            </td>

                            <td className="py-3 pl-4 pr-3 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => toggleFavorite(tpl.id, e)}
                                  aria-label={
                                    isStarred
                                      ? `Quitar ${tpl.name} de destacados`
                                      : `Agregar ${tpl.name} a destacados`
                                  }
                                  className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                                    isStarred
                                      ? "text-[#F9AB00] hover:bg-[#FEF7E0]"
                                      : "text-[#5F6368] hover:bg-[#E9EEF6]"
                                  }`}
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="w-4 h-4"
                                    fill={isStarred ? "currentColor" : "none"}
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                  </svg>
                                </button>

                                <Link
                                  href={tpl.href}
                                  className="inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-xs font-medium text-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] transition-colors"
                                >
                                  Abrir editor
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ---------- Reusable Material 3 Subcomponents ---------- */

function SidebarItem({
  active,
  label,
  badge,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  badge?: number;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between h-10 px-3.5 rounded-full text-sm transition-colors cursor-pointer ${
        active
          ? "bg-[#C2E7FF] text-[#001D35] font-medium"
          : "text-[#444746] hover:bg-[#E9EEF6] font-normal"
      }`}
    >
      <span className="inline-flex items-center gap-3 min-w-0">
        <span className="shrink-0">{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      {badge !== undefined && (
        <span
          className={`text-xs tabular-nums px-2 py-0.5 rounded-full ${
            active
              ? "bg-white/60 text-[#001D35] font-medium"
              : "text-[#5F6368]"
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function MetricCard({
  label,
  value,
  sublabel,
  accentBg,
  accentColor,
  icon,
  onClick,
}: {
  label: string;
  value: number;
  sublabel: string;
  accentBg: string;
  accentColor: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left p-4 rounded-2xl border border-[#E1E3E1] bg-white hover:bg-[#F8FAFD] hover:border-[#C2D7F8] transition-all cursor-pointer group"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#5F6368]">{label}</span>
        <span
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: accentBg, color: accentColor }}
        >
          {icon}
        </span>
      </div>
      <div className="mt-2.5 text-[28px] leading-none font-normal tracking-tight text-[#1F1F1F] tabular-nums">
        {value}
      </div>
      <p className="mt-1.5 text-xs text-[#5F6368] truncate">{sublabel}</p>
    </button>
  );
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
        active
          ? "bg-[#C2E7FF] border-transparent text-[#001D35]"
          : "bg-white border-[#DADCE0] text-[#444746] hover:bg-[#F1F3F4]"
      }`}
    >
      {active && (
        <svg
          viewBox="0 0 24 24"
          className="w-3.5 h-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}
