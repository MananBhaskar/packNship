"use client";

import React, { useMemo, useState } from "react";
import { Download, Printer, Search } from "lucide-react";
import { useApp } from "@/components/AuthProvider";
import { PAYMENT_MODES } from "@/lib/mockData";

export default function AllSalesReportPage() {
  const { sales, user } = useApp();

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
    <div className="space-y-6">
      {/* On-Screen Header & Controls (hidden when printing) */}
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#14132E]">
            All Sales Report
          </h1>
          <p className="text-xs text-[#5A5D76]">
            Filter, export to Excel, and print formal corporate sales reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFD21F] px-5 py-2 text-xs font-bold text-[#14132E] shadow-xs transition hover:bg-[#f0c20d]"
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
      <section className="no-print rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Search className="h-4 w-4 text-[#312E7D]" />
          <h2 className="font-display text-base font-bold text-[#14132E]">Filter Sales</h2>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            title="From Date"
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            title="To Date"
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterCustomer}
            onChange={(e) => setFilterCustomer(e.target.value)}
            placeholder="Customer..."
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
            placeholder="Company..."
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterTracking}
            onChange={(e) => setFilterTracking(e.target.value)}
            placeholder="Tracking No..."
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterReceiver}
            onChange={(e) => setFilterReceiver(e.target.value)}
            placeholder="Receiver..."
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <input
            type="text"
            value={filterMobile}
            onChange={(e) => setFilterMobile(e.target.value)}
            placeholder="Mobile..."
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
          />
          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value)}
            className="rounded-xl border border-[#DFE2EC] px-3 py-2 text-xs outline-none focus:border-[#312E7D]"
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
              <tr className="border-b border-[#DFE2EC] text-xs font-bold tracking-wider text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Invoice</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Company</th>
                <th className="pb-3 pr-4">Receiver</th>
                <th className="pb-3 pr-4">Tracking</th>
                <th className="pb-3 pr-4">Payment</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {filteredSales.map((s) => (
                <tr key={s.id} className="hover:bg-[#F2F3F8]/60">
                  <td className="py-3 pr-4 font-semibold text-[#312E7D]">{s.invoiceNo}</td>
                  <td className="py-3 pr-4 text-[#5A5D76]">{s.date}</td>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-[#14132E]">{s.customerName}</div>
                    <div className="text-xs text-[#5A5D76]">{s.mobile}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#5A5D76]">
                    {s.items.map((i) => i.company).filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#5A5D76]">{s.receiver || "—"}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-[#2287C8]">
                    {s.items.map((i) => i.trackingNumber).filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#F2F3F8] px-2.5 py-1 text-xs font-semibold">
                      {s.paymentMode}
                    </span>
                  </td>
                  <td className="py-3 text-right font-bold text-[#14132E]">
                    ${s.total.toFixed(2)}
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-[#5A5D76]">
                    No matching sales found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F2F3F8] px-5 py-3.5 text-sm">
          <div>
            <span className="text-xs font-semibold text-[#5A5D76] uppercase">
              Total Sales Count:{" "}
            </span>
            <span className="font-display text-base font-extrabold text-[#14132E]">
              {summary.count}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#5A5D76] uppercase">
              Total Amount:{" "}
            </span>
            <span className="font-display text-lg font-extrabold text-[#312E7D]">
              ${summary.netSales.toFixed(2)}
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CORPORATE PRINT-ONLY SALES RECORD REPORT (A4 Formal Document)         */}
      {/* ===================================================================== */}
      <div className="hidden print:block bg-white text-[#14132E] text-[11px] leading-relaxed">
        {/* 1. Report Header */}
        <header className="border-b-2 border-[#16153F] pb-4 mb-5 flex items-start justify-between">
          <div>
            <div className="font-display text-xl font-extrabold tracking-tight text-[#16153F] uppercase">
              Pack &amp; Ship Courier Inc
            </div>
            <div className="text-[10px] text-[#5A5D76] mt-0.5">
              Courier, Freight &amp; Packaging Services
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-lg font-extrabold tracking-wide text-[#312E7D] uppercase">
              Sales Record Report
            </div>
            <div className="mt-1 space-y-0.5 text-[10px] text-[#5A5D76]">
              <div>
                <span className="font-semibold text-[#14132E]">Reference:</span> {reportRef}
              </div>
              <div>
                <span className="font-semibold text-[#14132E]">Period:</span> {reportingPeriod}
              </div>
              <div>
                <span className="font-semibold text-[#14132E]">Generated:</span> {reportDate}
              </div>
              <div>
                <span className="font-semibold text-[#14132E]">Prepared By:</span>{" "}
                {user || "packnship"}
              </div>
            </div>
          </div>
        </header>

        {/* 2. Executive Summary */}
        <section className="mb-5">
          <h2 className="font-display text-xs font-bold tracking-wider text-[#16153F] uppercase border-b border-[#DFE2EC] pb-1 mb-2.5">
            1. Executive Summary
          </h2>
          <div className="grid grid-cols-3 gap-3 border border-[#DFE2EC] bg-[#F8F9FC] p-3">
            <div>
              <div className="text-[9px] font-semibold text-[#5A5D76] uppercase">
                Total Sales Revenue
              </div>
              <div className="text-sm font-bold text-[#16153F]">
                ${summary.netSales.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-semibold text-[#5A5D76] uppercase">
                Total Transactions
              </div>
              <div className="text-sm font-bold text-[#16153F]">{summary.count}</div>
            </div>
            <div>
              <div className="text-[9px] font-semibold text-[#5A5D76] uppercase">
                Total Products / Parcels Sold
              </div>
              <div className="text-sm font-bold text-[#16153F]">{summary.totalQty}</div>
            </div>
            <div>
              <div className="text-[9px] font-semibold text-[#5A5D76] uppercase">
                Amount Received
              </div>
              <div className="text-sm font-bold text-[#16153F]">
                ${summary.amountReceived.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-semibold text-[#5A5D76] uppercase">
                Outstanding Payments
              </div>
              <div className="text-sm font-bold text-[#16153F]">
                ${summary.outstandingBalance.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-semibold text-[#5A5D76] uppercase">
                Discounts / Taxes (GST/HST)
              </div>
              <div className="text-sm font-bold text-[#16153F]">
                ${summary.totalDiscounts.toFixed(2)} / ${summary.totalTax.toFixed(2)}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Detailed Sales Records */}
        <section className="mb-5">
          <h2 className="font-display text-xs font-bold tracking-wider text-[#16153F] uppercase border-b border-[#DFE2EC] pb-1 mb-2.5">
            2. Detailed Sales Records
          </h2>
          <table className="print-table w-full border-collapse text-[9.5px]">
            <thead>
              <tr className="bg-[#16153F] text-white text-left">
                <th className="py-1.5 px-2">S.No</th>
                <th className="py-1.5 px-2">Date</th>
                <th className="py-1.5 px-2">Invoice No.</th>
                <th className="py-1.5 px-2">Customer</th>
                <th className="py-1.5 px-2">Description</th>
                <th className="py-1.5 px-2 text-right">Qty</th>
                <th className="py-1.5 px-2 text-right">Tax</th>
                <th className="py-1.5 px-2 text-right">Total</th>
                <th className="py-1.5 px-2 text-right">Received</th>
                <th className="py-1.5 px-2 text-right">Outstanding</th>
                <th className="py-1.5 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]">
              {filteredSales.map((s, idx) => {
                const isOutstanding = s.paymentMode === "Store Account";
                const received = isOutstanding ? 0 : s.total;
                const outstanding = isOutstanding ? s.total : 0;
                return (
                  <tr key={s.id} className={idx % 2 === 1 ? "bg-[#F8F9FC]" : "bg-white"}>
                    <td className="py-1.5 px-2">{idx + 1}</td>
                    <td className="py-1.5 px-2 whitespace-nowrap">{s.date}</td>
                    <td className="py-1.5 px-2 font-semibold text-[#16153F]">{s.invoiceNo}</td>
                    <td className="py-1.5 px-2">{s.customerName}</td>
                    <td className="py-1.5 px-2">
                      {s.items.map((i) => i.itemName).join(", ")}
                    </td>
                    <td className="py-1.5 px-2 text-right">{s.totalQuantity}</td>
                    <td className="py-1.5 px-2 text-right">${s.taxTotal.toFixed(2)}</td>
                    <td className="py-1.5 px-2 text-right font-semibold">
                      ${s.total.toFixed(2)}
                    </td>
                    <td className="py-1.5 px-2 text-right">${received.toFixed(2)}</td>
                    <td className="py-1.5 px-2 text-right">${outstanding.toFixed(2)}</td>
                    <td className="py-1.5 px-2 font-semibold">
                      {isOutstanding ? "Outstanding" : "Paid"}
                    </td>
                  </tr>
                );
              })}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-4 text-center text-[#5A5D76]">
                    No sales records found for the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#16153F] bg-[#F2F3F8] font-bold text-[#16153F]">
                <td colSpan={5} className="py-2 px-2">
                  CONSOLIDATED TOTAL ({summary.count} Transactions)
                </td>
                <td className="py-2 px-2 text-right">{summary.totalQty}</td>
                <td className="py-2 px-2 text-right">${summary.totalTax.toFixed(2)}</td>
                <td className="py-2 px-2 text-right">${summary.netSales.toFixed(2)}</td>
                <td className="py-2 px-2 text-right">${summary.amountReceived.toFixed(2)}</td>
                <td className="py-2 px-2 text-right">
                  ${summary.outstandingBalance.toFixed(2)}
                </td>
                <td className="py-2 px-2" />
              </tr>
            </tfoot>
          </table>
        </section>

        {/* 4. Financial Summary & Remarks */}
        <section className="mb-6 grid grid-cols-2 gap-6 break-inside-avoid">
          <div>
            <h2 className="font-display text-xs font-bold tracking-wider text-[#16153F] uppercase border-b border-[#DFE2EC] pb-1 mb-2">
              3. Financial Summary
            </h2>
            <table className="w-full text-[10px]">
              <tbody className="divide-y divide-[#DFE2EC]">
                <tr>
                  <td className="py-1 text-[#5A5D76]">Gross Sales</td>
                  <td className="py-1 text-right font-semibold">
                    ${summary.grossSales.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 text-[#5A5D76]">Total Discounts</td>
                  <td className="py-1 text-right font-semibold">
                    -${summary.totalDiscounts.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 text-[#5A5D76]">Total Tax (GST / HST)</td>
                  <td className="py-1 text-right font-semibold">
                    ${summary.totalTax.toFixed(2)}
                  </td>
                </tr>
                <tr className="font-bold text-[#16153F]">
                  <td className="py-1.5">Net Sales</td>
                  <td className="py-1.5 text-right">${summary.netSales.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-1 text-[#5A5D76]">Amount Received</td>
                  <td className="py-1 text-right font-semibold">
                    ${summary.amountReceived.toFixed(2)}
                  </td>
                </tr>
                <tr className="font-bold text-[#16153F]">
                  <td className="py-1.5">Outstanding Balance</td>
                  <td className="py-1.5 text-right">
                    ${summary.outstandingBalance.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="font-display text-xs font-bold tracking-wider text-[#16153F] uppercase border-b border-[#DFE2EC] pb-1 mb-2">
              4. Conclusion &amp; Remarks
            </h2>
            <p className="text-[10px] text-[#5A5D76]">
              This report summarizes {summary.count} sales transaction(s) totaling $
              {summary.netSales.toFixed(2)} for the period ({reportingPeriod}).{" "}
              {summary.outstandingBalance > 0
                ? `Outstanding Store Account receivables of $${summary.outstandingBalance.toFixed(
                    2
                  )} are pending collection.`
                : "All recorded transactions have been settled in full."}
            </p>
          </div>
        </section>

        {/* 5. Authorization Section */}
        <section className="mb-6 grid grid-cols-3 gap-6 pt-4 break-inside-avoid">
          {["Prepared By", "Verified By", "Approved By"].map((role) => (
            <div key={role} className="border-t border-[#14132E] pt-2 text-[10px]">
              <div className="font-bold text-[#16153F] uppercase">{role}</div>
              <div className="mt-4 text-[#5A5D76]">Name: ______________________</div>
              <div className="mt-2 text-[#5A5D76]">Signature: __________________</div>
              <div className="mt-2 text-[#5A5D76]">Date: _______________________</div>
            </div>
          ))}
        </section>

        {/* 6. Print Footer */}
        <footer className="border-t border-[#DFE2EC] pt-2 flex justify-between text-[9px] text-[#5A5D76]">
          <span>Pack &amp; Ship Courier Inc — Official Sales Record Report</span>
          <span>Generated on {reportDate}</span>
        </footer>
      </div>
    </div>
  );
}
