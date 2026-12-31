"use client";

import React, { useMemo, useState } from "react";
import { Download, Pencil, Printer, Search, Trash2, X } from "lucide-react";
import { useApp } from "@/components/AuthProvider";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { PAYMENT_MODES, PaymentMode, SaleRecord } from "@/lib/mockData";

export default function AllSalesReportPage() {
  const { sales, updateSale, deleteSale, user } = useApp();
  const [editSale, setEditSale] = useState<SaleRecord | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filterCustomer, setFilterCustomer] = useState("");
  const [filterTracking, setFilterTracking] = useState("");
  const [filterReceiver, setFilterReceiver] = useState("");
  const [filterMobile, setFilterMobile] = useState("");
  const [filterPayment, setFilterPayment] = useState("");
  const [filterCompany, setFilterCompany] = useState("");

  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      if (fromDate && s.date < fromDate) return false;
      if (toDate && s.date > toDate) return false;
      if (
        filterCustomer &&
        !s.customerName.toLowerCase().includes(filterCustomer.toLowerCase())
      )
        return false;
      if (filterMobile && !s.mobile.toLowerCase().includes(filterMobile.toLowerCase()))
        return false;
      if (
        filterReceiver &&
        !s.receiver.toLowerCase().includes(filterReceiver.toLowerCase())
      )
        return false;
      if (filterPayment && s.paymentMode !== filterPayment) return false;
      if (
        filterTracking &&
        !s.items.some((it) =>
          it.trackingNumber.toLowerCase().includes(filterTracking.toLowerCase())
        )
      )
        return false;
      if (
        filterCompany &&
        !s.items.some((it) =>
          it.company.toLowerCase().includes(filterCompany.toLowerCase())
        )
      )
        return false;
      return true;
    });
  }, [
    sales,
    fromDate,
    toDate,
    filterCustomer,
    filterMobile,
    filterReceiver,
    filterPayment,
    filterTracking,
    filterCompany,
  ]);

  const summary = useMemo(() => {
    let grossSales = 0;
    let totalDiscounts = 0;
    let totalTax = 0;
    let netSales = 0;
    let totalQty = 0;
    let amountReceived = 0;
    let outstandingBalance = 0;

    for (const s of filteredSales) {
      totalQty += s.totalQuantity;
      totalTax += s.taxTotal;
      netSales += s.total;

      for (const it of s.items) {
        const lineGross = it.quantity * it.rate;
        const lineDisc = lineGross * (it.discountPct / 100);
        grossSales += lineGross;
        totalDiscounts += lineDisc;
      }

      if (s.paymentMode === "Store Account") {
        outstandingBalance += s.total;
      } else {
        amountReceived += s.total;
      }
    }

    return {
      count: filteredSales.length,
      totalQty,
      grossSales,
      totalDiscounts,
      totalTax,
      netSales,
      amountReceived,
      outstandingBalance,
    };
  }, [filteredSales]);

  const handleExportExcel = () => {
    const headers = [
      "Invoice",
      "Date",
      "Customer",
      "Mobile",
      "Receiver",
      "Company",
      "Tracking",
      "Payment Mode",
      "Qty",
      "Sub Total",
      "Tax",
      "Total",
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? "");
      return `"${str.replaceAll('"', '""')}"`;
    };

    const rows = filteredSales.map((s) => [
      s.invoiceNo,
      s.date,
      s.customerName,
      s.mobile,
      s.receiver,
      s.items.map((i) => i.company).filter(Boolean).join(", "),
      s.items.map((i) => i.trackingNumber).filter(Boolean).join(", "),
      s.paymentMode,
      s.totalQuantity,
      s.subTotal.toFixed(2),
      s.taxTotal.toFixed(2),
      s.total.toFixed(2),
    ]);

    rows.push([
      "TOTAL",
      "",
      `Count: ${summary.count}`,
      "",
      "",
      "",
      "",
      "",
      summary.totalQty,
      (summary.netSales - summary.totalTax).toFixed(2),
      summary.totalTax.toFixed(2),
      summary.netSales.toFixed(2),
    ]);

    const csvContent = [headers, ...rows]
      .map((r) => r.map(escapeCsv).join(","))
      .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `packnship-all-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reportDate = new Date().toISOString().slice(0, 10);
  const reportingPeriod =
    fromDate || toDate
      ? `${fromDate || "Start"} to ${toDate || "Present"}`
      : "All Available Records";
  const reportRef = `SRR-${reportDate.replaceAll("-", "")}-${summary.count}`;

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* On-Screen Header & Controls (hidden when printing) */}
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E2038]">
            All Sales Report
          </h1>
          <p className="text-xs text-[#646A82]">
            Filter, export to Excel, and print formal corporate sales reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFD21F] px-5 py-2 text-xs font-bold text-[#1E2038] shadow-xs transition hover:bg-[#f0c20d]"
          >
            <Download className="h-4 w-4" />
            Export Excel
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-[#312E7D] px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#16153F]"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* On-Screen Filter & Table (hidden when printing) */}
      <section className="no-print rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Search className="h-4 w-4 text-[#312E7D]" />
          <h2 className="font-display text-base font-bold text-[#1E2038]">Filter Sales</h2>
        </div>

        <div className="mb-5 grid grid-cols-2 items-end gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <div className="min-w-0">
            <label className="mb-1 block text-[10px] font-bold text-[#646A82] uppercase">
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              title="From Date"
              className="w-full min-w-0 max-w-full rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
            />
          </div>
          <div className="min-w-0">
            <label className="mb-1 block text-[10px] font-bold text-[#646A82] uppercase">
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              title="To Date"
              className="w-full min-w-0 max-w-full rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
            />
          </div>
          <input
            type="text"
            value={filterCustomer}
            onChange={(e) => setFilterCustomer(e.target.value)}
            placeholder="Customer..."
            className="rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
            placeholder="Company..."
            className="rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterTracking}
            onChange={(e) => setFilterTracking(e.target.value)}
            placeholder="Tracking No..."
            className="rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterReceiver}
            onChange={(e) => setFilterReceiver(e.target.value)}
            placeholder="Receiver..."
            className="rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterMobile}
            onChange={(e) => setFilterMobile(e.target.value)}
            placeholder="Mobile..."
            className="rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value)}
            className="rounded-xl border border-[#E4E7F0] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          >
            <option value="">All Payments</option>
            {PAYMENT_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E7F0] text-xs font-bold tracking-wider text-[#646A82] uppercase">
                <th className="pb-3 pr-4">Invoice</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Company</th>
                <th className="pb-3 pr-4">Receiver</th>
                <th className="pb-3 pr-4">Tracking</th>
                <th className="pb-3 pr-4">Payment</th>
                <th className="pb-3 pr-4 text-right">Total</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7F0]/60">
              {filteredSales.map((s) => (
                <tr key={s.id} className="hover:bg-[#F4F6FA]/60">
                  <td className="py-3 pr-4 font-semibold text-[#312E7D]">{s.invoiceNo}</td>
                  <td className="py-3 pr-4 text-[#646A82]">{s.date}</td>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-[#1E2038]">{s.customerName}</div>
                    <div className="text-xs text-[#646A82]">{s.mobile}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#646A82]">
                    {s.items.map((i) => i.company).filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#646A82]">{s.receiver || "—"}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-[#2287C8]">
                    {s.items.map((i) => i.trackingNumber).filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#F4F6FA] px-2.5 py-1 text-xs font-semibold">
                      {s.paymentMode}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right font-bold text-[#1E2038]">
                    ${s.total.toFixed(2)}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditSale(s)}
                        className="rounded-lg p-1.5 text-[#312E7D] hover:bg-[#312E7D]/10"
                        title="Edit Sale"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(s.id)}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                        title="Delete Sale"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-sm text-[#646A82]">
                    No matching sales found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F4F6FA] px-5 py-3.5 text-sm">
          <div>
            <span className="text-xs font-semibold text-[#646A82] uppercase">
              Total Sales Count:{" "}
            </span>
            <span className="font-display text-base font-extrabold text-[#1E2038]">
              {summary.count}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#646A82] uppercase">
              Total Amount:{" "}
            </span>
            <span className="font-display text-lg font-extrabold text-[#312E7D]">
              ${summary.netSales.toFixed(2)}
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CORPORATE PRINT-ONLY SALES REPORT (A4 Formal Document)                */}
      {/* ===================================================================== */}
      <div className="hidden print:block bg-white text-[#1E2038] text-[11px] leading-relaxed">
        {/* 1. Report Header */}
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
                Sales Report
              </div>
              <div className="mt-8 text-[10px] text-[#646A82]">{reportRef}</div>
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

        {/* 2. Summary Strip */}
        <section className="mb-5 grid grid-cols-3 gap-4 bg-[#F4F6FA] px-4 py-3.5">
          <div>
            <div className="text-[9px] font-bold text-[#646A82] uppercase">Total Sales</div>
            <div className="mt-1 font-display text-xl font-extrabold text-[#16153F]">
              ${summary.netSales.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-bold text-[#646A82] uppercase">Received</div>
            <div className="mt-1 font-display text-xl font-extrabold text-[#16153F]">
              ${summary.amountReceived.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-bold text-[#646A82] uppercase">Outstanding</div>
            <div className="mt-1 font-display text-xl font-extrabold text-[#16153F]">
              ${summary.outstandingBalance.toFixed(2)}
            </div>
          </div>
        </section>

        {/* 3. Sales Transactions Table */}
        <section className="mb-5">
          <h2 className="font-display text-sm font-bold text-[#16153F]">
            Sales transactions
          </h2>
          <p className="mb-2.5 text-[10px] text-[#646A82]">
            {summary.count} transactions / {summary.totalQty} products and parcels
          </p>

          <table className="print-table w-full border-collapse text-[10px]">
            <thead>
              <tr className="bg-[#16153F] text-white text-left">
                <th className="py-2 px-2.5">Date / Invoice</th>
                <th className="py-2 px-2.5">Customer / Description</th>
                <th className="py-2 px-2.5 text-right">Qty</th>
                <th className="py-2 px-2.5 text-right">Tax</th>
                <th className="py-2 px-2.5 text-right">Total</th>
                <th className="py-2 px-2.5 text-right">Received</th>
                <th className="py-2 px-2.5 text-right">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7F0]">
              {filteredSales.map((s) => {
                const isOutstanding = s.paymentMode === "Store Account";
                const received = isOutstanding ? 0 : s.total;
                const due = isOutstanding ? s.total : 0;
                return (
                  <tr key={s.id}>
                    <td className="py-2 px-2.5 align-top whitespace-nowrap">
                      <div className="text-[#1E2038]">{s.date}</div>
                      <div className="text-[9.5px] text-[#646A82]">{s.invoiceNo}</div>
                    </td>
                    <td className="py-2 px-2.5 align-top">
                      <div className="font-bold text-[#1E2038]">{s.customerName}</div>
                      <div className="text-[9.5px] text-[#646A82]">
                        {s.items.map((i) => i.itemName).join(", ")}
                      </div>
                    </td>
                    <td className="py-2 px-2.5 text-right align-top">{s.totalQuantity}</td>
                    <td className="py-2 px-2.5 text-right align-top">{s.taxTotal.toFixed(2)}</td>
                    <td className="py-2 px-2.5 text-right align-top font-semibold">
                      {s.total.toFixed(2)}
                    </td>
                    <td className="py-2 px-2.5 text-right align-top">{received.toFixed(2)}</td>
                    <td className="py-2 px-2.5 text-right align-top">{due.toFixed(2)}</td>
                  </tr>
                );
              })}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-[#646A82]">
                    No sales records found for the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-[#F4F6FA] font-bold text-[#16153F]">
                <td colSpan={2} className="py-2 px-2.5">
                  Total
                </td>
                <td className="py-2 px-2.5 text-right">{summary.totalQty}</td>
                <td className="py-2 px-2.5 text-right">{summary.totalTax.toFixed(2)}</td>
                <td className="py-2 px-2.5 text-right">{summary.netSales.toFixed(2)}</td>
                <td className="py-2 px-2.5 text-right">{summary.amountReceived.toFixed(2)}</td>
                <td className="py-2 px-2.5 text-right">
                  {summary.outstandingBalance.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>

          <p className="mt-2 text-[9px] text-[#646A82]">
            All amounts in CAD. Zero balance indicates payment received.
          </p>
        </section>

        {/* 4. Financial Summary */}
        <section className="mb-6 break-inside-avoid">
          <h2 className="font-display text-sm font-bold text-[#16153F] mb-2">
            Financial summary
          </h2>
          <table className="w-full text-[10.5px]">
            <tbody className="divide-y divide-[#E4E7F0]">
              <tr>
                <td className="py-1.5 text-[#646A82]">Gross sales</td>
                <td className="py-1.5 text-right font-medium text-[#1E2038]">
                  ${summary.grossSales.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 text-[#646A82]">Discounts</td>
                <td className="py-1.5 text-right font-medium text-[#1E2038]">
                  -${summary.totalDiscounts.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 text-[#646A82]">GST / HST</td>
                <td className="py-1.5 text-right font-medium text-[#1E2038]">
                  ${summary.totalTax.toFixed(2)}
                </td>
              </tr>
              <tr className="font-bold text-[#16153F]">
                <td className="py-2">Net sales</td>
                <td className="py-2 text-right">${summary.netSales.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 5. Print Footer */}
        <footer className="border-t border-[#E4E7F0] pt-2 flex justify-between text-[9px] text-[#646A82]">
          <span>PACK &amp; SHIP COURIER INC. / Sales report</span>
          <span>1</span>
        </footer>
      </div>

      {/* Edit Sale Modal */}
      {editSale && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Edit Sale — {editSale.invoiceNo}
              </h3>
              <button
                type="button"
                onClick={() => setEditSale(null)}
                className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editSale.customerName.trim()) return;
                updateSale(editSale);
                setEditSale(null);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editSale.date}
                    onChange={(e) => setEditSale({ ...editSale, date: e.target.value })}
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Payment Mode
                  </label>
                  <select
                    value={editSale.paymentMode}
                    onChange={(e) =>
                      setEditSale({ ...editSale, paymentMode: e.target.value as PaymentMode })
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
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={editSale.customerName}
                  onChange={(e) =>
                    setEditSale({ ...editSale, customerName: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Mobile
                  </label>
                  <input
                    type="tel"
                    minLength={7}
                    maxLength={15}
                    pattern="[0-9+\-\s()]{7,15}"
                    title="Enter a valid 7–15 digit phone number"
                    value={editSale.mobile}
                    onChange={(e) => setEditSale({ ...editSale, mobile: e.target.value })}
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Receiver
                  </label>
                  <input
                    type="text"
                    value={editSale.receiver}
                    onChange={(e) => setEditSale({ ...editSale, receiver: e.target.value })}
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditSale(null)}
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
        title="Delete Sale"
        description="Are you sure you want to delete this sale invoice? This action cannot be undone."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) deleteSale(pendingDeleteId);
          setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
