"use client";

import React from "react";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { useApp } from "@/components/AuthProvider";

const REPORT_TITLES: Record<string, string> = {
  ledger: "Account Ledger",
  "payment-summary": "Payment Wise Summary",
  "sale-item-detail": "Sale Item Detail",
  "sale-item-summary": "Sale Item Summary",
  "sale-tax-summary": "Sale Tax Summary",
  "stock-balance": "Stock Balance",
  "stock-ledger": "Stock Ledger",
};

export default function ReportsPage() {
  const params = useParams<{ type: string }>();
  const type = params?.type || "payment-summary";
  const title = REPORT_TITLES[type] || "Report";

  const { sales, items, transactions } = useApp();

  // Payment-wise aggregation
  const paymentMap = new Map<string, { count: number; total: number }>();
  for (const s of sales) {
    const prev = paymentMap.get(s.paymentMode) || { count: 0, total: 0 };
    paymentMap.set(s.paymentMode, { count: prev.count + 1, total: prev.total + s.total });
  }

  // Item-wise aggregation
  const itemMap = new Map<string, { qty: number; amount: number }>();
  for (const s of sales) {
    for (const it of s.items) {
      const prev = itemMap.get(it.itemName) || { qty: 0, amount: 0 };
      const net = it.quantity * it.rate * (1 - it.discountPct / 100);
      itemMap.set(it.itemName, { qty: prev.qty + it.quantity, amount: prev.amount + net });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#14132E]">{title}</h1>
          <p className="text-xs text-[#5A5D76]">Live summary generated from POS &amp; inventory</p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 rounded-full bg-[#312E7D] px-5 py-2 text-xs font-bold text-white hover:bg-[#16153F]"
        >
          <Printer className="h-4 w-4" />
          Print Report
        </button>
      </div>

      <div className="overflow-x-auto rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs">
        {type === "payment-summary" && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE2EC] text-xs font-bold text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Payment Mode</th>
                <th className="pb-3 pr-4 text-right">Invoices</th>
                <th className="pb-3 text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {Array.from(paymentMap.entries()).map(([mode, data]) => (
                <tr key={mode}>
                  <td className="py-3 pr-4 font-semibold text-[#14132E]">{mode}</td>
                  <td className="py-3 pr-4 text-right text-[#5A5D76]">{data.count}</td>
                  <td className="py-3 text-right font-bold text-[#312E7D]">
                    ${data.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {type === "sale-item-summary" && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE2EC] text-xs font-bold text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Item Name</th>
                <th className="pb-3 pr-4 text-right">Total Qty</th>
                <th className="pb-3 text-right">Net Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {Array.from(itemMap.entries()).map(([name, data]) => (
                <tr key={name}>
                  <td className="py-3 pr-4 font-semibold text-[#14132E]">{name}</td>
                  <td className="py-3 pr-4 text-right text-[#5A5D76]">{data.qty}</td>
                  <td className="py-3 text-right font-bold text-[#312E7D]">
                    ${data.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {type === "sale-item-detail" && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE2EC] text-xs font-bold text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Invoice</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Item</th>
                <th className="pb-3 pr-4">Tracking</th>
                <th className="pb-3 pr-4 text-right">Qty</th>
                <th className="pb-3 text-right">Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {sales.flatMap((s) =>
                s.items.map((it) => (
                  <tr key={s.id + it.id}>
                    <td className="py-3 pr-4 font-semibold text-[#312E7D]">{s.invoiceNo}</td>
                    <td className="py-3 pr-4 text-[#5A5D76]">{s.date}</td>
                    <td className="py-3 pr-4 font-medium text-[#14132E]">{it.itemName}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-[#2287C8]">
                      {it.trackingNumber || "—"}
                    </td>
                    <td className="py-3 pr-4 text-right">{it.quantity}</td>
                    <td className="py-3 text-right font-bold">
                      ${(it.quantity * it.rate * (1 - it.discountPct / 100)).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {type === "sale-tax-summary" && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE2EC] text-xs font-bold text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Invoice</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4 text-right">Sub Total</th>
                <th className="pb-3 pr-4 text-right">Tax (HST/GST)</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {sales.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4 font-semibold text-[#312E7D]">{s.invoiceNo}</td>
                  <td className="py-3 pr-4 text-[#5A5D76]">{s.date}</td>
                  <td className="py-3 pr-4">{s.customerName}</td>
                  <td className="py-3 pr-4 text-right">${s.subTotal.toFixed(2)}</td>
                  <td className="py-3 pr-4 text-right font-semibold text-[#2287C8]">
                    ${s.taxTotal.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-bold">${s.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {(type === "stock-balance" || type === "stock-ledger") && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE2EC] text-xs font-bold text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Code</th>
                <th className="pb-3 pr-4">Item Name</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4 text-right">Rate</th>
                <th className="pb-3 text-right">Available Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="py-3 pr-4 font-mono text-xs text-[#312E7D]">{it.code}</td>
                  <td className="py-3 pr-4 font-semibold text-[#14132E]">{it.name}</td>
                  <td className="py-3 pr-4 text-[#5A5D76]">{it.category}</td>
                  <td className="py-3 pr-4 text-right">${it.rate.toFixed(2)}</td>
                  <td className="py-3 text-right font-bold text-[#2287C8]">{it.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {type === "ledger" && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE2EC] text-xs font-bold text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Voucher / Invoice</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Party / Head</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {sales.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4 text-[#5A5D76]">{s.date}</td>
                  <td className="py-3 pr-4 font-semibold text-[#312E7D]">{s.invoiceNo}</td>
                  <td className="py-3 pr-4">Sale</td>
                  <td className="py-3 pr-4">{s.customerName}</td>
                  <td className="py-3 text-right font-bold text-emerald-600">
                    +${s.total.toFixed(2)}
                  </td>
                </tr>
              ))}
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 pr-4 text-[#5A5D76]">{t.date}</td>
                  <td className="py-3 pr-4 font-semibold text-[#312E7D]">{t.voucherNo}</td>
                  <td className="py-3 pr-4">{t.type}</td>
                  <td className="py-3 pr-4">{t.partyOrHead}</td>
                  <td className="py-3 text-right font-bold text-[#14132E]">
                    ${t.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
