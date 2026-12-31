"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useApp } from "@/components/AuthProvider";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { PAYMENT_MODES, PaymentMode, TransactionRecord } from "@/lib/mockData";

const TX_TITLES: Record<string, TransactionRecord["type"]> = {
  expenses: "Expenses",
  purchase: "Purchase",
};

export default function TransactionsPage() {
  const params = useParams<{ type: string }>();
  const slug = params?.type || "expenses";
  const txType = TX_TITLES[slug] || "Expenses";

  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useApp();

  const [date, setDate] = useState(() =>
    new Date().toLocaleDateString("en-CA", { timeZone: "America/Edmonton" })
  );
  const [partyOrHead, setPartyOrHead] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("Cash");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editTx, setEditTx] = useState<TransactionRecord | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyOrHead.trim() || !amount) return;

    addTransaction({
      id: Math.random().toString(36).slice(2, 9),
      voucherNo: `${txType.slice(0, 3).toUpperCase()}-2026-${302 + transactions.length}`,
      date,
      type: txType,
      partyOrHead: partyOrHead.trim(),
      paymentMode,
      amount: Number(amount),
      notes: notes.trim(),
    });

    setPartyOrHead("");
    setAmount("");
    setNotes("");
    setAddOpen(false);
  };

  const filtered = transactions.filter((t) => {
    if (t.type !== txType) return false;
    if (fromDate && t.date < fromDate) return false;
    if (toDate && t.date > toDate) return false;
    return true;
  });

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E2038]">{txType}</h1>
          <p className="text-xs text-[#646A82]">Record and review {txType.toLowerCase()} vouchers</p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFD21F] px-5 py-2.5 font-display text-xs font-bold text-[#1E2038] shadow-xs transition hover:bg-[#f0c20d]"
        >
          <Plus className="h-4 w-4" />
          Add {txType}
        </button>
      </div>

      <div className="rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="shrink-0 text-xs font-bold text-[#312E7D]">Filter by Date:</span>
          <div className="flex flex-1 items-center gap-2">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              title="From Date"
              className="w-full min-w-0 flex-1 rounded-xl border border-[#E4E7F0] px-2.5 py-1.5 text-xs outline-none focus:border-[#312E7D]"
            />
            <span className="shrink-0 text-xs text-[#646A82]">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              title="To Date"
              className="w-full min-w-0 flex-1 rounded-xl border border-[#E4E7F0] px-2.5 py-1.5 text-xs outline-none focus:border-[#312E7D]"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E4E7F0] text-xs font-bold text-[#646A82] uppercase">
              <th className="pb-3 pr-4">Voucher No</th>
              <th className="pb-3 pr-4">Date</th>
              <th className="pb-3 pr-4">Party / Head</th>
              <th className="pb-3 pr-4">Payment</th>
              <th className="pb-3 pr-4 text-right">Amount</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7F0]/60">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-[#F4F6FA]/60">
                <td className="py-3 pr-4 font-semibold text-[#312E7D]">{t.voucherNo}</td>
                <td className="py-3 pr-4 text-[#646A82]">{t.date}</td>
                <td className="py-3 pr-4 font-medium text-[#1E2038]">{t.partyOrHead}</td>
                <td className="py-3 pr-4">
                  <span className="rounded-full bg-[#F4F6FA] px-2.5 py-1 text-xs font-semibold">
                    {t.paymentMode}
                  </span>
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-right font-bold text-red-600">
                  -${t.amount.toFixed(2)}
                </td>
                <td className="py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditTx(t)}
                      className="rounded-lg p-1.5 text-[#312E7D] hover:bg-[#312E7D]/10"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(t.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-[#646A82]">
                  No {txType.toLowerCase()} vouchers recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F4F6FA] px-5 py-3.5 text-sm">
          <div>
            <span className="text-xs font-semibold text-[#646A82] uppercase">
              Total {txType} Count:{" "}
            </span>
            <span className="font-display text-base font-extrabold text-[#1E2038]">
              {filtered.length}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#646A82] uppercase">
              Total Amount:{" "}
            </span>
            <span className="font-display text-lg font-extrabold text-red-600">
              -${filtered.reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
      {/* Add Voucher Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Add {txType}
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  {txType === "Purchase" ? "Supplier Name *" : "Expense Head *"}
                </label>
                <input
                  type="text"
                  value={partyOrHead}
                  onChange={(e) => setPartyOrHead(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Payment Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Amount ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-full border border-[#E4E7F0] px-5 py-2 text-xs font-bold text-[#646A82] hover:bg-[#F4F6FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#FFD21F] px-6 py-2 font-display text-xs font-bold text-[#1E2038] shadow-xs hover:bg-[#f0c20d]"
                >
                  Save Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Voucher Modal */}
      {editTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Edit {txType} — {editTx.voucherNo}
              </h3>
              <button
                type="button"
                onClick={() => setEditTx(null)}
                className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editTx.partyOrHead.trim()) return;
                updateTransaction(editTx);
                setEditTx(null);
              }}
              className="space-y-3"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Date
                </label>
                <input
                  type="date"
                  value={editTx.date}
                  onChange={(e) => setEditTx({ ...editTx, date: e.target.value })}
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  {txType === "Purchase" ? "Supplier Name *" : "Expense Head *"}
                </label>
                <input
                  type="text"
                  value={editTx.partyOrHead}
                  onChange={(e) => setEditTx({ ...editTx, partyOrHead: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Payment Mode
                  </label>
                  <select
                    value={editTx.paymentMode}
                    onChange={(e) =>
                      setEditTx({ ...editTx, paymentMode: e.target.value as PaymentMode })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editTx.amount}
                    onChange={(e) =>
                      setEditTx({ ...editTx, amount: Number(e.target.value) })
                    }
                    required
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTx(null)}
                  className="rounded-full border border-[#E4E7F0] px-5 py-2 text-xs font-bold text-[#646A82] hover:bg-[#F4F6FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#FFD21F] px-6 py-2 font-display text-xs font-bold text-[#1E2038] shadow-xs hover:bg-[#f0c20d]"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteId)}
        title={`Delete ${txType}`}
        description="Are you sure you want to delete this voucher? This action cannot be undone."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) deleteTransaction(pendingDeleteId);
          setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
