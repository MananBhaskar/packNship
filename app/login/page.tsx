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
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (login(username, password)) {
      router.push("/");
    } else {
      setError("Invalid Username or Password. Use packnship / packnship.");
    }
  };

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-[#F4F6FA] lg:grid-cols-2">
      {/* Left Brand & Feature Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0C0B26] p-12 text-white lg:flex">
        {/* Background Cargo / Air Freight Photo */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1400&q=80')",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0C0B26]/95 via-[#16153F]/85 to-[#312E7D]/80" />

        {/* Animated Airplane & Route Glow */}
        <div className="animate-fly pointer-events-none absolute right-14 top-16 z-10 hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-md xl:flex">
          <Plane className="h-4 w-4 text-[#FFD21F]" />
          <span className="text-[11px] font-semibold text-white/90">
            Express Air &amp; Ground
          </span>
        </div>
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#2287C8]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#FFD21F]/15 blur-3xl" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#2287C8] shadow-lg ring-2 ring-[#FFD21F]/80">
            <Globe className="h-7 w-7 text-white" />
            <Plane className="absolute -right-1 -top-1 h-5 w-5 rotate-12 text-[#FFD21F]" />
          </div>
          <div>
            <div className="font-display text-lg font-extrabold tracking-wide uppercase">
              Pack &amp; Ship
            </div>
            <div className="text-[11px] font-semibold tracking-widest text-[#FFD21F] uppercase">
              Courier Inc • Admin Portal
            </div>
          </div>
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 my-auto max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-[#FFD21F]">
            <Plane className="h-3.5 w-3.5" />
            Store Operations &amp; Point-of-Sale
          </div>

          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Pack &amp; Ship <span className="text-[#FFD21F]">Admin Portal</span>
          </h1>

          <p className="text-base text-white/75">
            Shipments, tracking numbers, regional taxes, and corporate reports in one fast, unified workspace.
          </p>

          <ul className="space-y-3.5 pt-2 text-sm text-white/90">
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FFD21F]" />
              <span>Multi-item POS invoicing &amp; instant Tax Invoice printing</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FFD21F]" />
              <span>Auto-calculated Canadian regional GST / HST rates</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FFD21F]" />
              <span>Real-time Master Data, Excel exports &amp; A4 PDF reports</span>
            </li>
          </ul>
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-white/50">
          <span>© 2026 Pack &amp; Ship Courier Inc</span>
          <span>Toronto HQ • POS v2.0</span>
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
        <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-[#E4E7F0] bg-white shadow-xl">
          {/* Top Accent Bar */}
          <div className="flex h-1.5 w-full">
            <div className="w-2/3 bg-[#312E7D]" />
            <div className="w-1/3 bg-[#FFD21F]" />
          </div>

          <div className="p-8 sm:p-10">
            {/* Mobile Brand Header */}
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#2287C8] ring-2 ring-[#FFD21F]">
                <Globe className="h-5 w-5 text-white" />
                <Plane className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rotate-12 text-[#FFD21F]" />
              </div>
              <div>
                <div className="font-display text-sm font-extrabold text-[#1E2038] uppercase">
                  Pack &amp; Ship Courier
                </div>
                <div className="text-[10px] font-semibold tracking-widest text-[#312E7D] uppercase">
                  POS &amp; Admin Portal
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
                className="mt-2 w-full rounded-2xl bg-[#312E7D] py-3.5 font-display text-sm font-bold text-white shadow-md transition hover:bg-[#16153F] active:scale-[0.99]"
              >
                Sign In to Portal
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
