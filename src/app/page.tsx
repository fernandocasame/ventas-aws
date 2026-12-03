"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";

const USER_STORAGE_KEY = "receipt_studio_user_v1";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const completeSignIn = (userEmail: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);

    const normalizedEmail = userEmail.trim() || "admin@receiptstudio.app";
    const namePart = normalizedEmail.split("@")[0] || "Usuario";
    const displayName = namePart
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

    try {
      window.localStorage.setItem(
        USER_STORAGE_KEY,
        JSON.stringify({
          email: normalizedEmail,
          name: displayName,
          rememberMe,
          signedInAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage errors
    }

    setTimeout(() => {
      router.push("/dashboard");
    }, 320);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Ingresa un correo electrónico válido para continuar.");
      return;
    }
    if (password.trim().length < 3) {
      setErrorMessage("Ingresa tu contraseña (mínimo 3 caracteres).");
      return;
    }
    completeSignIn(email);
  };

  const handleDemoAccess = () => {
    const demoEmail = "admin@receiptstudio.app";
    setEmail(demoEmail);
    setPassword("demo1234");
    completeSignIn(demoEmail);
  };

  return (
    <main className="min-h-screen bg-[#F0F4F9] flex flex-col items-center justify-center px-4 py-8 sm:px-6 relative overflow-hidden">
      {/* Subtle Google-toned ambient accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-[#4285F4]/[0.07] blur-3xl" />
        <div className="absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-[#34A853]/[0.06] blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-[920px]">
        {/* Material 3 Google Sign-in Card */}
        <section className="bg-white rounded-[28px] border border-[#E1E3E1] shadow-[0_2px_12px_rgba(60,64,67,0.06)] p-7 sm:p-10 md:p-12">
          {/* Top 4-color subtle progress bar when submitting */}
          {isSubmitting && (
            <div className="mb-6 -mt-2 h-1 w-full rounded-full bg-[#E8F0FE] overflow-hidden">
              <div className="h-full w-2/3 bg-[#1A73E8] rounded-full animate-pulse" />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
            {/* Left Column: Google-style Identity & Intro */}
            <div className="md:col-span-5 flex flex-col justify-between h-full">
              <div>
                <BrandLogo size="lg" />

                <h1 className="mt-7 text-[32px] sm:text-[36px] leading-[1.18] font-normal tracking-[-0.02em] text-[#1F1F1F]">
                  Iniciar sesión
                </h1>
                <p className="mt-3 text-[15px] leading-relaxed text-[#444746]">
                  Accede a tu espacio de{" "}
                  <span className="font-medium text-[#1F1F1F]">
                    Receipt Studio
                  </span>{" "}
                  para gestionar, editar y exportar recibos y facturas en PDF.
                </p>
              </div>

              {/* Workspace Highlights */}
              <div className="mt-8 pt-6 border-t border-[#F1F3F4] hidden md:block">
                <ul className="space-y-3 text-[13px] text-[#444746]">
                  <li className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    12 plantillas listas de tiendas y facturas
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#188038] flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    Edición en vivo con cálculo automático
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#FEF7E0] text-[#B06000] flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    Exportación limpia directa a impresión o PDF
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Column: Material 3 Outlined Form */}
            <div className="md:col-span-7 md:pt-12">
              <form className="space-y-5" onSubmit={handleLogin} noValidate>
                {/* Error Alert */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#FCE8E6] text-[#B3261E] text-sm"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5 shrink-0 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4" />
                      <path d="M12 16h.01" />
                    </svg>
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Info Alert */}
                {infoMessage && (
                  <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#E8F0FE] text-[#174EA6] text-sm">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5 shrink-0 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4" />
                      <path d="M12 8h.01" />
                    </svg>
                    <span>{infoMessage}</span>
                  </div>
                )}

                {/* Email Floating Label Input */}
                <div className="relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder=" "
                    className="peer block w-full h-14 px-4 pt-3 pb-2 text-[15px] text-[#1F1F1F] bg-white rounded-xl border border-[#747775] hover:border-[#1F1F1F] focus:border-2 focus:border-[#1A73E8] focus:outline-none transition-colors"
                  />
                  <label
                    htmlFor="email"
                    className="pointer-events-none absolute left-3.5 top-4 px-1 text-[15px] text-[#5F6368] bg-white transition-all duration-150 origin-left
                      peer-focus:-top-2.5 peer-focus:text-xs peer-focus:font-medium peer-focus:text-[#1A73E8]
                      peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-medium"
                  >
                    Correo electrónico
                  </label>
                </div>

                {/* Password Floating Label Input */}
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder=" "
                    className="peer block w-full h-14 pl-4 pr-12 pt-3 pb-2 text-[15px] text-[#1F1F1F] bg-white rounded-xl border border-[#747775] hover:border-[#1F1F1F] focus:border-2 focus:border-[#1A73E8] focus:outline-none transition-colors"
                  />
                  <label
                    htmlFor="password"
                    className="pointer-events-none absolute left-3.5 top-4 px-1 text-[15px] text-[#5F6368] bg-white transition-all duration-150 origin-left
                      peer-focus:-top-2.5 peer-focus:text-xs peer-focus:font-medium peer-focus:text-[#1A73E8]
                      peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-medium"
                  >
                    Contraseña
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                        <line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Options Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                  <label className="inline-flex items-center gap-2.5 text-sm text-[#444746] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#747775] text-[#1A73E8] accent-[#1A73E8] cursor-pointer"
                    />
                    <span>Mantener sesión iniciada</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setInfoMessage(
                        "Puedes ingresar con cualquier correo válido o usar el botón «Acceso demo» para entrar al instante."
                      )
                    }
                    className="text-sm font-medium text-[#1A73E8] hover:text-[#174EA6] hover:bg-[#E8F0FE]/60 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                {/* Helper note */}
                <p className="text-xs leading-relaxed text-[#5F6368] pt-1">
                  ¿No es tu equipo? Usa el modo invitado para iniciar sesión de
                  forma privada o accede directamente con una cuenta de
                  demostración.
                </p>

                {/* Primary & Secondary Action Buttons */}
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleDemoAccess}
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full text-sm font-medium text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span>Acceso demo</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 h-10 px-7 rounded-full text-sm font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] active:bg-[#1557B0] shadow-[0_1px_2px_rgba(26,115,232,0.3)] hover:shadow-[0_2px_6px_rgba(26,115,232,0.35)] transition-all cursor-pointer disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <svg
                          className="w-4 h-4 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="3"
                          />
                          <path
                            className="opacity-90"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                          />
                        </svg>
                        <span>Ingresando...</span>
                      </>
                    ) : (
                      <span>Iniciar sesión</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* Authentic Google Sign-In Footer */}
        <footer className="mt-5 px-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#444746]">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[#E1E5EB]/60 transition-colors">
            <span>Español (Latinoamérica)</span>
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5 text-[#5F6368]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          <div className="flex items-center gap-5">
            <span className="hover:text-[#1F1F1F] transition-colors cursor-default">
              Ayuda
            </span>
            <span className="hover:text-[#1F1F1F] transition-colors cursor-default">
              Privacidad
            </span>
            <span className="hover:text-[#1F1F1F] transition-colors cursor-default">
              Condiciones
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}
