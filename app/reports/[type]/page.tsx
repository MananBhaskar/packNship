"use client";

import React, { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Printer, Search } from "lucide-react";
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

  const { sales, items, transactions, user } = useApp();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      if (fromDate && s.date < fromDate) return false;
      if (toDate && s.date > toDate) return false;
      return true;
    });
  }, [sales, fromDate, toDate]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (fromDate && t.date < fromDate) return false;
      if (toDate && t.date > toDate) return false;
      return true;
    });
  }, [transactions, fromDate, toDate]);

  // Payment-wise aggregation
  const paymentMap = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const s of filteredSales) {
      const prev = map.get(s.paymentMode) || { count: 0, total: 0 };
      map.set(s.paymentMode, { count: prev.count + 1, total: prev.total + s.total });
    }
    return map;
  }, [filteredSales]);

  // Item-wise aggregation
  const itemMap = useMemo(() => {
    const map = new Map<string, { qty: number; amount: number }>();
    for (const s of filteredSales) {
      for (const it of s.items) {
        const prev = map.get(it.itemName) || { qty: 0, amount: 0 };
        const net = it.quantity * it.rate * (1 - it.discountPct / 100);
        map.set(it.itemName, { qty: prev.qty + it.quantity, amount: prev.amount + net });
      }
    }
    return map;
  }, [filteredSales]);

  const reportDate = new Date().toISOString().slice(0, 10);
  const reportingPeriod =
    fromDate || toDate
      ? `${fromDate || "Start"} to ${toDate || "Present"}`
      : "All Available Records";

  const summaryFooter = useMemo(() => {
    if (type === "payment-summary") {
      const count = filteredSales.length;
      const amount = filteredSales.reduce((s, x) => s + x.total, 0);
      return { countLabel: "Total Invoices", count, amountLabel: "Total Amount", amount: `$${amount.toFixed(2)}` };
    }
    if (type === "sale-item-summary") {
      let qty = 0;
      let amount = 0;
      for (const v of itemMap.values()) {
        qty += v.qty;
        amount += v.amount;
      }
      return { countLabel: "Total Qty Sold", count: qty, amountLabel: "Total Net Sales", amount: `$${amount.toFixed(2)}` };
    }
    if (type === "sale-item-detail") {
      const lineItems = filteredSales.flatMap((s) => s.items);
      const amount = lineItems.reduce(
        (sum, it) => sum + it.quantity * it.rate * (1 - it.discountPct / 100),
        0
      );
      return { countLabel: "Total Line Items", count: lineItems.length, amountLabel: "Total Net Amount", amount: `$${amount.toFixed(2)}` };
    }
    if (type === "sale-tax-summary") {
      const tax = filteredSales.reduce((s, x) => s + x.taxTotal, 0);
      const total = filteredSales.reduce((s, x) => s + x.total, 0);
      return { countLabel: "Total Invoices", count: filteredSales.length, amountLabel: `Total Tax / Gross`, amount: `$${tax.toFixed(2)} / $${total.toFixed(2)}` };
    }
    if (type === "stock-balance") {
      const totalStock = items.reduce((s, x) => s + x.stock, 0);
      return { countLabel: "Total Catalog Items", count: items.length, amountLabel: "Total Stock Units", amount: String(totalStock) };
    }
    if (type === "stock-ledger") {
      const movements = filteredSales.flatMap((s) => s.items);
      const totalOut = movements.reduce((sum, it) => sum + it.quantity, 0);
      return { countLabel: "Total Movements", count: movements.length, amountLabel: "Total Qty Out", amount: String(totalOut) };
    }
    const salesTotal = filteredSales.reduce((s, x) => s + x.total, 0);
    return {
      countLabel: "Total Entries",
      count: filteredSales.length + filteredTransactions.length,
      amountLabel: "Total Sales",
      amount: `$${salesTotal.toFixed(2)}`,
    };
  }, [type, filteredSales, filteredTransactions, itemMap, items]);

  const renderTable = (isPrint = false) => {
    const thClass = isPrint
      ? "bg-[#16153F] text-white text-left text-[10px] font-bold uppercase"
      : "border-b border-[#E4E7F0] text-xs font-bold text-[#646A82] uppercase";
    const cellPy = isPrint ? "py-1.5 px-2 text-[10px]" : "py-3 pr-4";

    if (type === "payment-summary") {
      return (
        <table className={`w-full text-left text-sm ${isPrint ? "print-table border-collapse" : ""}`}>
          <thead>
            <tr className={thClass}>
              <th className={cellPy}>Payment Mode</th>
              <th className={`${cellPy} text-right`}>Invoices</th>
              <th className={`${cellPy} text-right`}>Total Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7F0]/60">
            {Array.from(paymentMap.entries()).map(([mode, data]) => (
              <tr key={mode}>
                <td className={`${cellPy} font-semibold text-[#1E2038]`}>{mode}</td>
                <td className={`${cellPy} text-right text-[#646A82]`}>{data.count}</td>
                <td className={`${cellPy} text-right font-bold text-[#312E7D]`}>
                  ${data.total.toFixed(2)}
                </td>
              </tr>
            ))}
            {paymentMap.size === 0 && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-sm text-[#646A82]">
                  No payment records found for this date range.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      );
    }

    if (type === "sale-item-summary") {
      return (
        <table className={`w-full text-left text-sm ${isPrint ? "print-table border-collapse" : ""}`}>
          <thead>
            <tr className={thClass}>
              <th className={cellPy}>Item Name</th>
              <th className={`${cellPy} text-right`}>Total Qty</th>
              <th className={`${cellPy} text-right`}>Net Sales</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7F0]/60">
            {Array.from(itemMap.entries()).map(([name, data]) => (
              <tr key={name}>
                <td className={`${cellPy} font-semibold text-[#1E2038]`}>{name}</td>
                <td className={`${cellPy} text-right text-[#646A82]`}>{data.qty}</td>
                <td className={`${cellPy} text-right font-bold text-[#312E7D]`}>
                  ${data.amount.toFixed(2)}
                </td>
              </tr>
            ))}
            {itemMap.size === 0 && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-sm text-[#646A82]">
                  No item sales found for this date range.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      );
    }

    if (type === "sale-item-detail") {
      return (
        <table className={`w-full text-left text-sm ${isPrint ? "print-table border-collapse" : ""}`}>
          <thead>
            <tr className={thClass}>
              <th className={cellPy}>Invoice</th>
              <th className={cellPy}>Date</th>
              <th className={cellPy}>Item</th>
              <th className={cellPy}>Tracking</th>
              <th className={`${cellPy} text-right`}>Qty</th>
              <th className={`${cellPy} text-right`}>Net</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7F0]/60">
            {filteredSales.flatMap((s) =>
              s.items.map((it) => (
                <tr key={s.id + it.id}>
                  <td className={`${cellPy} whitespace-nowrap font-semibold text-[#312E7D]`}>
                    {s.invoiceNo}
                  </td>
                  <td className={`${cellPy} whitespace-nowrap text-[#646A82]`}>{s.date}</td>
                  <td className={`${cellPy} font-medium text-[#1E2038]`}>{it.itemName}</td>
                  <td className={`${cellPy} font-mono text-xs text-[#2287C8]`}>
                    {it.trackingNumber || "—"}
                  </td>
                  <td className={`${cellPy} text-right`}>{it.quantity}</td>
                  <td className={`${cellPy} text-right font-bold`}>
                    ${(it.quantity * it.rate * (1 - it.discountPct / 100)).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-[#646A82]">
                    No sale item details found for this date range.
                  </td>
                </tr>
              )}
          </tbody>
        </table>
      );
    }

    if (type === "sale-tax-summary") {
      return (
        <table className={`w-full text-left text-sm ${isPrint ? "print-table border-collapse" : ""}`}>
          <thead>
            <tr className={thClass}>
              <th className={cellPy}>Invoice</th>
              <th className={cellPy}>Date</th>
              <th className={cellPy}>Customer</th>
              <th className={`${cellPy} text-right`}>Sub Total</th>
              <th className={`${cellPy} text-right`}>Tax (HST/GST)</th>
              <th className={`${cellPy} text-right`}>Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7F0]/60">
            {filteredSales.map((s) => (
              <tr key={s.id}>
                <td className={`${cellPy} whitespace-nowrap font-semibold text-[#312E7D]`}>
                  {s.invoiceNo}
                </td>
                <td className={`${cellPy} whitespace-nowrap text-[#646A82]`}>{s.date}</td>
                <td className={cellPy}>{s.customerName}</td>
                <td className={`${cellPy} text-right`}>${s.subTotal.toFixed(2)}</td>
                <td className={`${cellPy} text-right font-semibold text-[#2287C8]`}>
                  ${s.taxTotal.toFixed(2)}
                </td>
                <td className={`${cellPy} text-right font-bold`}>${s.total.toFixed(2)}</td>
              </tr>
            ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-[#646A82]">
                    No tax records found for this date range.
                  </td>
                </tr>
              )}
          </tbody>
        </table>
      );
    }

    if (type === "stock-balance") {
      return (
        <table className={`w-full text-left text-sm ${isPrint ? "print-table border-collapse" : ""}`}>
          <thead>
            <tr className={thClass}>
              <th className={cellPy}>Code</th>
              <th className={cellPy}>Item Name</th>
              <th className={cellPy}>Category</th>
              <th className={`${cellPy} text-right`}>Rate</th>
              <th className={`${cellPy} text-right`}>Available Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7F0]/60">
            {items.map((it) => (
              <tr key={it.id}>
                <td className={`${cellPy} font-mono text-xs text-[#312E7D]`}>{it.code}</td>
                <td className={`${cellPy} font-semibold text-[#1E2038]`}>{it.name}</td>
                <td className={`${cellPy} text-[#646A82]`}>{it.category}</td>
                <td className={`${cellPy} text-right`}>${it.rate.toFixed(2)}</td>
                <td className={`${cellPy} text-right font-bold text-[#2287C8]`}>{it.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    if (type === "stock-ledger") {
      return (
        <table className={`w-full text-left text-sm ${isPrint ? "print-table border-collapse" : ""}`}>
          <thead>
            <tr className={thClass}>
              <th className={cellPy}>Date</th>
              <th className={cellPy}>Invoice No.</th>
              <th className={cellPy}>Type</th>
              <th className={cellPy}>Item Name</th>
              <th className={cellPy}>Tracking</th>
              <th className={`${cellPy} text-right`}>Qty Out</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E7F0]/60">
            {filteredSales.flatMap((s) =>
              s.items.map((it) => (
                <tr key={`sl-${s.id}-${it.id}`}>
                  <td className={`${cellPy} whitespace-nowrap text-[#646A82]`}>{s.date}</td>
                  <td className={`${cellPy} whitespace-nowrap font-semibold text-[#312E7D]`}>
                    {s.invoiceNo}
                  </td>
                  <td className={cellPy}>Sale (Out)</td>
                  <td className={`${cellPy} font-medium text-[#1E2038]`}>{it.itemName}</td>
                  <td className={`${cellPy} font-mono text-xs text-[#2287C8]`}>
                    {it.trackingNumber || "—"}
                  </td>
                  <td className={`${cellPy} text-right font-bold text-red-600`}>
                    -{it.quantity}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      );
    }

    return (
      <table className={`w-full text-left text-sm ${isPrint ? "print-table border-collapse" : ""}`}>
        <thead>
          <tr className={thClass}>
            <th className={cellPy}>Date</th>
            <th className={cellPy}>Voucher / Invoice</th>
            <th className={cellPy}>Type</th>
            <th className={cellPy}>Party / Head</th>
            <th className={`${cellPy} text-right`}>Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E7F0]/60">
          {filteredSales.map((s) => (
            <tr key={s.id}>
              <td className={`${cellPy} whitespace-nowrap text-[#646A82]`}>{s.date}</td>
              <td className={`${cellPy} whitespace-nowrap font-semibold text-[#312E7D]`}>
                {s.invoiceNo}
              </td>
              <td className={cellPy}>Sale</td>
              <td className={cellPy}>{s.customerName}</td>
              <td className={`${cellPy} text-right font-bold text-emerald-600`}>
                +${s.total.toFixed(2)}
              </td>
            </tr>
          ))}
          {filteredTransactions.map((t) => (
            <tr key={t.id}>
              <td className={`${cellPy} whitespace-nowrap text-[#646A82]`}>{t.date}</td>
              <td className={`${cellPy} whitespace-nowrap font-semibold text-[#312E7D]`}>
                {t.voucherNo}
              </td>
              <td className={cellPy}>{t.type}</td>
              <td className={cellPy}>{t.partyOrHead}</td>
              <td className={`${cellPy} text-right font-bold text-red-600`}>
                -${t.amount.toFixed(2)}
              </td>
            </tr>
          ))}
            {filteredSales.length === 0 && filteredTransactions.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-[#646A82]">
                  No ledger entries found for this date range.
                </td>
              </tr>
            )}
        </tbody>
      </table>
    );
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* On-Screen Header & Print Button */}
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E2038]">{title}</h1>
          <p className="text-xs text-[#646A82]">Live summary generated from POS &amp; inventory</p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-[#312E7D] px-5 py-2 text-xs font-bold text-white hover:bg-[#16153F]"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>

      {/* On-Screen Date Filter & Table */}
      <div className="no-print space-y-4 rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#312E7D] shrink-0">
            <Search className="h-4 w-4" />
            Filter by Date:
          </div>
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

        <div className="overflow-x-auto">{renderTable(false)}</div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F4F6FA] px-5 py-3.5 text-sm">
          <div>
            <span className="text-xs font-semibold text-[#646A82] uppercase">
              {summaryFooter.countLabel}:{" "}
            </span>
            <span className="font-display text-base font-extrabold text-[#1E2038]">
              {summaryFooter.count}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#646A82] uppercase">
              {summaryFooter.amountLabel}:{" "}
            </span>
            <span className="font-display text-lg font-extrabold text-[#312E7D]">
              {summaryFooter.amount}
            </span>
          </div>
        </div>
      </div>

      {/* Corporate Print-Only Document */}
      <div className="hidden print:block bg-white text-[#1E2038] text-[11px] leading-relaxed">
        <header className="mb-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="inline-flex flex-col items-center rounded-sm bg-[#FFD21F] px-3 py-2">
                <img
                  src="/logo-light.webp"
                  alt="Pack & Ship Courier"
                  className="h-9 w-auto object-contain"
                />
                <div className="mt-1 font-display text-[10px] font-extrabold tracking-tight text-[#16153F] uppercase leading-none">
                  Pack &amp; Ship Courier
                </div>
              </div>
              <div className="mt-2 text-[11px] font-bold text-[#16153F]">
                Pack &amp; Ship Courier Inc.
              </div>
            </div>

            <div className="text-right">
              <div className="font-display text-2xl font-extrabold tracking-wide text-[#16153F] uppercase">
                {title}
              </div>
              <div className="mt-8 text-[10px] text-[#646A82]">
                {reportDate.replaceAll("-", "")}
              </div>
            </div>
          </div>

          <div className="mt-2 h-[2.5px] w-full bg-[#FFD21F]" />

          <div className="mt-3 grid grid-cols-3 gap-4 text-[10px]">
            <div>
              <div className="text-[9px] font-bold text-[#646A82] uppercase">Report Period</div>
              <div className="mt-0.5 font-medium text-[#1E2038]">{reportingPeriod}</div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-[#646A82] uppercase">Generated</div>
              <div className="mt-0.5 font-medium text-[#1E2038]">{reportDate}</div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-[#646A82] uppercase">Prepared By</div>
              <div className="mt-0.5 font-medium text-[#1E2038]">{user || "packnship"}</div>
            </div>
          </div>
        </header>

        <section className="mb-4">{renderTable(true)}</section>

        <div className="mb-4 flex justify-between bg-[#F4F6FA] px-3 py-2 text-[10px] font-bold text-[#16153F]">
          <span>
            {summaryFooter.countLabel}: {summaryFooter.count}
          </span>
          <span>
            {summaryFooter.amountLabel}: {summaryFooter.amount}
          </span>
        </div>

        <footer className="border-t border-[#E4E7F0] pt-2 flex justify-between text-[9px] text-[#646A82]">
          <span>PACK &amp; SHIP COURIER INC. / {title}</span>
          <span>1</span>
        </footer>
      </div>
    </div>
  );
}
