"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Lock, Plane, User } from "lucide-react";
import { useApp } from "@/components/AuthProvider";

export default function LoginPage() {
  const { login } = useApp();
  const router = useRouter();
  const [username, setUsername] = useState("packnship");
  const [password, setPassword] = useState("packnship");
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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0C0B26] px-4 py-12">
      {/* Subtle radial glow matching Pack & Ship hero */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#312E7D]/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#2287C8]/25 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-[28px] border border-white/15 bg-[#16153F]/90 p-8 shadow-2xl backdrop-blur-md">
        {/* Brand Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#2287C8] shadow-lg ring-4 ring-[#FFD21F]/80">
            <Globe className="h-9 w-9 text-white" />
            <Plane className="absolute -right-1 -top-1 h-6 w-6 rotate-12 text-[#FFD21F]" />
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white uppercase">
            Pack &amp; Ship <span className="text-[#FFD21F]">Courier</span>
          </h1>
          <p className="mt-1 text-sm text-white/65">
            Admin &amp; Point-of-Sale Portal — Sign in to start your session
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wider text-white/75 uppercase">
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                className="w-full rounded-full border border-white/15 bg-[#0C0B26] py-3 pl-11 pr-4 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#FFD21F]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wider text-white/75 uppercase">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full rounded-full border border-white/15 bg-[#0C0B26] py-3 pl-11 pr-4 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#FFD21F]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-2 w-full rounded-full bg-[#FFD21F] py-3.5 font-display text-sm font-bold text-[#14132E] shadow-lg transition hover:bg-[#f0c20d] active:scale-[0.99]"
          >
            Sign In to Portal
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-white/10 bg-[#0C0B26]/60 px-4 py-3 text-center text-xs text-white/60">
          Demo credentials: <span className="font-semibold text-[#FFD21F]">packnship</span> /{" "}
          <span className="font-semibold text-[#FFD21F]">packnship</span>
        </div>
      </div>
    </div>
  );
}
