"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Globe, Lock, Plane, User } from "lucide-react";
import { useApp } from "@/components/AuthProvider";

export default function LoginPage() {
  const { login } = useApp();
  const router = useRouter();
  const [username, setUsername] = useState("packnship");
  const [password, setPassword] = useState("packnship");
  const [showPassword, setShowPassword] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (login(username, password)) {
      setIsSigningIn(true);
      setTimeout(() => {
        router.push("/");
      }, 350);
    } else {
      setError("Invalid Username or Password. Use packnship / packnship.");
    }
  };

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-[#F4F6FA] lg:grid-cols-2">
      {/* Left Brand & Feature Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0C0B26] via-[#16153F] to-[#312E7D] p-12 text-white lg:flex">
        {/* Large Animated Blue World Globe + 3 Golden Airplanes with Golden Trails */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-55">
          <svg
            viewBox="0 0 600 600"
            className="h-[115%] w-[115%] max-w-none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="globeGrad" cx="45%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#2287C8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0C0B26" stopOpacity="0.05" />
              </radialGradient>
            </defs>

            {/* Main Blue Globe */}
            <circle
              cx="300"
              cy="300"
              r="240"
              fill="url(#globeGrad)"
              stroke="#2287C8"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {/* Latitude & Longitude Lines */}
            <ellipse
              cx="300"
              cy="300"
              rx="240"
              ry="85"
              stroke="#2287C8"
              strokeOpacity="0.3"
              strokeWidth="1.2"
            />
            <ellipse
              cx="300"
              cy="300"
              rx="240"
              ry="165"
              stroke="#2287C8"
              strokeOpacity="0.25"
              strokeWidth="1.2"
            />
            <ellipse
              cx="300"
              cy="300"
              rx="95"
              ry="240"
              stroke="#2287C8"
              strokeOpacity="0.3"
              strokeWidth="1.2"
            />
            <ellipse
              cx="300"
              cy="300"
              rx="175"
              ry="240"
              stroke="#2287C8"
              strokeOpacity="0.25"
              strokeWidth="1.2"
            />
            <line
              x1="60"
              y1="300"
              x2="540"
              y2="300"
              stroke="#2287C8"
              strokeOpacity="0.25"
              strokeWidth="1.2"
            />
            <line
              x1="300"
              y1="60"
              x2="300"
              y2="540"
              stroke="#2287C8"
              strokeOpacity="0.25"
              strokeWidth="1.2"
            />

            {/* Golden Flight Trails */}
            <path
              d="M 110 260 Q 250 120 460 200"
              stroke="#FFD21F"
              strokeOpacity="0.7"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <path
              d="M 480 350 Q 310 470 130 370"
              stroke="#FFD21F"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <path
              d="M 190 140 Q 360 250 430 430"
              stroke="#FFD21F"
              strokeOpacity="0.55"
              strokeWidth="1.8"
              strokeDasharray="5 6"
            />

            {/* Golden Airplane 1 */}
            <g className="animate-plane-1" transform="translate(210, 175)">
              <path
                d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
                fill="#FFD21F"
              />
            </g>

            {/* Golden Airplane 2 */}
            <g className="animate-plane-2" transform="translate(360, 395)">
              <path
                d="M10 2L12 8L18 10L12 12L10 18L8 12L2 10L8 8L10 2Z"
                fill="#FFD21F"
              />
            </g>

            {/* Golden Airplane 3 */}
            <g className="animate-plane-3" transform="translate(285, 250)">
              <path
                d="M9 1L11 7L17 9L11 11L9 17L7 11L1 9L7 7L9 1Z"
                fill="#FFD21F"
              />
            </g>
          </svg>
        </div>

        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#2287C8]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#FFD21F]/15 blur-3xl" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3.5">
          <img
            src="/logo-dark.webp"
            alt="Pack & Ship Courier"
            className="h-14 w-auto object-contain"
          />
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold tracking-wide text-white uppercase">
              Pack &amp; Ship
            </div>
            <div className="text-[11px] font-semibold tracking-widest text-[#FFD21F] uppercase">
              Courier Inc • Admin Portal
            </div>
          </div>
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 my-auto max-w-md space-y-5">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Pack &amp; Ship <span className="text-[#FFD21F]">Admin Portal</span>
          </h1>

          <p className="text-base text-white/80">
            Shipments, POS invoicing, regional taxes, and reports in one unified workspace.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-white/90">
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FFD21F]" />
              <span>Multi-item Sales POS &amp; Tax Invoice printing</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FFD21F]" />
              <span>Canadian regional GST / HST &amp; carrier tracking</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FFD21F]" />
              <span>Master data, Excel exports &amp; A4 corporate reports</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 text-xs text-white/45">
          Pack &amp; Ship Courier Inc
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div
        className="relative flex min-h-dvh items-center justify-center p-6 sm:p-10"
        style={{
          backgroundImage:
            "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div className="animate-fade-in-up w-full max-w-md overflow-hidden rounded-[28px] border border-[#E4E7F0] bg-white shadow-2xl">
          {/* Top Accent Bar */}
          <div className="flex h-1.5 w-full">
            <div className="w-2/3 bg-[#312E7D]" />
            <div className="w-1/3 bg-[#FFD21F]" />
          </div>

          <div className="p-8 sm:p-10">
            {/* Mobile Brand Header */}
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <img
                src="/logo-light.webp"
                alt="Pack & Ship Courier"
                className="h-12 w-12 object-contain"
              />
              <div>
                <div className="font-display text-sm font-extrabold text-[#1E2038] uppercase">
                  Pack &amp; Ship Courier
                </div>
                <div className="text-[10px] font-semibold tracking-widest text-[#312E7D] uppercase">
                  Admin Portal
                </div>
              </div>
            </div>

            <div className="mb-7">
              <h2 className="font-display text-2xl font-extrabold text-[#1E2038]">
                Sign in
              </h2>
              <p className="mt-1 text-sm text-[#646A82]">
                Enter your store credentials to access the portal.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#646A82] uppercase">
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646A82]" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    required
                    className="w-full rounded-2xl border border-[#E4E7F0] bg-[#F4F6FA] py-3 pl-11 pr-4 text-sm text-[#1E2038] placeholder-[#646A82]/60 outline-none transition focus:border-[#312E7D] focus:bg-white focus:ring-2 focus:ring-[#312E7D]/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-wider text-[#646A82] uppercase">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646A82]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="w-full rounded-2xl border border-[#E4E7F0] bg-[#F4F6FA] py-3 pl-11 pr-11 text-sm text-[#1E2038] placeholder-[#646A82]/60 outline-none transition focus:border-[#312E7D] focus:bg-white focus:ring-2 focus:ring-[#312E7D]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#646A82] hover:text-[#1E2038]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSigningIn}
                className="mt-2 w-full rounded-2xl bg-gradient-to-r from-[#312E7D] to-[#16153F] py-3.5 font-display text-sm font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:opacity-75"
              >
                {isSigningIn ? "Signing in..." : "Sign In to Portal"}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-[#E4E7F0] bg-[#F4F6FA] px-4 py-3 text-center text-xs text-[#646A82]">
              Demo credentials:{" "}
              <span className="font-bold text-[#312E7D]">packnship</span> /{" "}
              <span className="font-bold text-[#312E7D]">packnship</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
