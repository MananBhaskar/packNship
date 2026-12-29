"use client";

import React, { useState } from "react";
import { Building2, Check, Mail, Phone, Shield, User } from "lucide-react";
import { useApp } from "@/components/AuthProvider";

export default function AdminProfilePage() {
  const { user } = useApp();

  const [storeName, setStoreName] = useState("Pack & Ship Courier Inc");
  const [adminName, setAdminName] = useState("Store Administrator");
  const [email, setEmail] = useState("admin@packnship.ca");
  const [phone, setPhone] = useState("416-555-0100");
  const [address, setAddress] = useState("Toronto, ON, Canada");
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeName, adminName, email, phone, address }),
      });
    } catch {
      // ignore
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E2038]">
            Admin Profile
          </h1>
          <p className="text-xs text-[#646A82]">
            Manage store administrator details and portal preferences
          </p>
        </div>

        {saved && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#312E7D] px-4 py-2 text-xs font-bold text-[#FFD21F] shadow-sm">
            <Check className="h-4 w-4" />
            Profile updated
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Summary Card */}
        <div className="rounded-[24px] border border-[#E4E7F0] bg-white p-6 shadow-xs">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#312E7D] to-[#16153F] font-display text-2xl font-extrabold text-[#FFD21F] shadow-md">
              PS
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1E2038]">
              {adminName}
            </h2>
            <p className="text-xs font-semibold text-[#312E7D]">@{user || "packnship"}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#2287C8]/15 px-3 py-1 text-xs font-semibold text-[#2287C8]">
              <Shield className="h-3.5 w-3.5" />
              Store Admin
            </span>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#E4E7F0] pt-5 text-xs text-[#646A82]">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-4 w-4 text-[#312E7D]" />
              <span>{storeName}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#312E7D]" />
              <span>{email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#312E7D]" />
              <span>{phone}</span>
            </div>
          </div>
        </div>

        {/* Editable Details Form */}
        <form
          onSubmit={handleSave}
          className="rounded-[24px] border border-[#E4E7F0] bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div className="mb-5 flex items-center gap-2 border-b border-[#E4E7F0] pb-3">
            <User className="h-4 w-4 text-[#312E7D]" />
            <h3 className="font-display text-base font-bold text-[#1E2038]">
              Account &amp; Store Information
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Username
              </label>
              <input
                type="text"
                value={user || "packnship"}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-[#E4E7F0] bg-[#F4F6FA] px-3 py-2 text-sm text-[#646A82]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Admin Display Name
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Store Name
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Contact Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Location
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="rounded-full bg-[#FFD21F] px-7 py-2.5 font-display text-xs font-bold text-[#1E2038] shadow-xs transition hover:bg-[#f0c20d]"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
