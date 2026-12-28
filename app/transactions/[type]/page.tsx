"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { useApp } from "@/components/AuthProvider";
import { PAYMENT_MODES, PaymentMode, TransactionRecord } from "@/lib/mockData";

const TX_TITLES: Record<string, TransactionRecord["type"]> = {
  expenses: "Expenses",
  "expenses-2": "Expenses 2",
  purchase: "Purchase",
  "store-account-receive": "Store Account Receive",
};

export default function TransactionsPage() {
  const params = useParams<{ type: string }>();
  const slug = params?.type || "expenses";
  const txType = TX_TITLES[slug] || "Expenses";

  const { transactions, addTransaction, deleteTransaction } = useApp();

  const [date, setDate] = useState("2026-12-14");
  const [partyOrHead, setPartyOrHead] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("Cash");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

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
  };

  const filtered = transactions.filter((t) => {
    if (t.type !== txType) return false;
    if (fromDate && t.date < fromDate) return false;
    if (toDate && t.date > toDate) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#14132E]">{txType}</h1>
        <p className="text-xs text-[#5A5D76]">Record and review {txType.toLowerCase()} vouchers</p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs sm:grid-cols-5"
      >
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-xl border border-[#DFE2EC] bg-[#F2F3F8]/60 px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
        />
        <input
          type="text"
          value={partyOrHead}
          onChange={(e) => setPartyOrHead(e.target.value)}
          placeholder={
            txType === "Store Account Receive"
              ? "Customer Name *"
              : txType === "Purchase"
              ? "Supplier Name *"
              : "Expense Head *"
          }
          required
          className="rounded-xl border border-[#DFE2EC] bg-[#F2F3F8]/60 px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
        />
        <select
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
          className="rounded-xl border border-[#DFE2EC] bg-[#F2F3F8]/60 px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
        >
          {PAYMENT_MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <input
          type="number"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount ($) *"
          required
          className="rounded-xl border border-[#DFE2EC] bg-[#F2F3F8]/60 px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFD21F] px-4 py-2 font-display text-xs font-bold text-[#14132E] shadow-xs hover:bg-[#f0c20d]"
        >
          <Plus className="h-4 w-4" />
          Save Voucher
        </button>
      </form>

      <div className="overflow-x-auto rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-[#312E7D]">Filter by Date:</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            title="From Date"
            className="rounded-xl border border-[#DFE2EC] px-3 py-1.5 text-xs outline-none focus:border-[#312E7D]"
          />
          <span className="text-xs text-[#5A5D76]">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            title="To Date"
            className="rounded-xl border border-[#DFE2EC] px-3 py-1.5 text-xs outline-none focus:border-[#312E7D]"
          />
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#DFE2EC] text-xs font-bold text-[#5A5D76] uppercase">
              <th className="pb-3 pr-4">Voucher No</th>
              <th className="pb-3 pr-4">Date</th>
              <th className="pb-3 pr-4">Party / Head</th>
              <th className="pb-3 pr-4">Payment</th>
              <th className="pb-3 pr-4 text-right">Amount</th>
              <th className="pb-3 text-right">Del</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFE2EC]/60">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-[#F2F3F8]/60">
                <td className="py-3 pr-4 font-semibold text-[#312E7D]">{t.voucherNo}</td>
                <td className="py-3 pr-4 text-[#5A5D76]">{t.date}</td>
                <td className="py-3 pr-4 font-medium text-[#14132E]">{t.partyOrHead}</td>
                <td className="py-3 pr-4">
                  <span className="rounded-full bg-[#F2F3F8] px-2.5 py-1 text-xs font-semibold">
                    {t.paymentMode}
                  </span>
                </td>
                <td className="py-3 pr-4 text-right font-bold text-[#14132E]">
                  ${t.amount.toFixed(2)}
                </td>
                <td className="py-3 text-right">
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-[#5A5D76]">
                  No {txType.toLowerCase()} vouchers recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
