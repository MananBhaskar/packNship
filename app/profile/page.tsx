"use client";

import React, { useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Shield } from "lucide-react";
import { useApp } from "@/components/AuthProvider";

export default function AdminProfilePage() {
  const { user, showToast } = useApp();

  const [newUsername, setNewUsername] = useState(user || "packnship");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (!newUsername.trim()) {
      setError("Login ID cannot be empty.");
      return;
    }
    if (!currentPassword) {
      setError("Please enter your current password.");
      return;
    }
    if (newPassword && newPassword === currentPassword) {
      const msg = "New password cannot be the same as your current password.";
      setError(msg);
      showToast(msg, "error");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      const msg = "New password and confirm password do not match.";
      setError(msg);
      showToast(msg, "error");
      return;
    }

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentUsername: user || "packnship",
          newUsername: newUsername.trim().toLowerCase(),
          currentPassword,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Failed to update credentials.";
        setError(msg);
        showToast(msg, "error");
        return;
      }

      if (typeof window !== "undefined" && data.username) {
        localStorage.setItem("packnship_user", data.username);
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSaved(true);
      showToast("Login credentials updated successfully");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Network error while updating credentials.");
    }
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E2038]">
            Admin Profile
          </h1>
          <p className="text-xs text-[#646A82]">
            Update your portal Login ID and Password
          </p>
        </div>

        {saved && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#312E7D] px-4 py-2 text-xs font-bold text-[#FFD21F] shadow-sm">
            <Check className="h-4 w-4" />
            Credentials updated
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
              Store Administrator
            </h2>
            <p className="text-xs font-semibold text-[#312E7D]">
              @{newUsername || user || "packnship"}
            </p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#2287C8]/15 px-3 py-1 text-xs font-semibold text-[#2287C8]">
              <Shield className="h-3.5 w-3.5" />
              Store Admin
            </span>
          </div>
        </div>

        {/* Login ID & Password Form */}
        <form
          onSubmit={handleSave}
          className="rounded-[24px] border border-[#E4E7F0] bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div className="mb-5 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#312E7D]" />
              <h3 className="font-display text-base font-bold text-[#1E2038]">
                Login Credentials
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#646A82] hover:text-[#1E2038]"
            >
              {showPasswords ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" /> Hide
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" /> Show
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Login ID (Username) *
              </label>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                required
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Current Password *
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                placeholder="Enter current password"
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                New Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                Confirm New Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="rounded-full bg-[#FFD21F] px-7 py-2.5 font-display text-xs font-bold text-[#1E2038] shadow-xs transition hover:bg-[#f0c20d]"
            >
              Update Credentials
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
