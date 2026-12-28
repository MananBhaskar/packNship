"use client";

import React, { useMemo, useState } from "react";
import { Download, Printer, Search } from "lucide-react";
import { useApp } from "@/components/AuthProvider";
import { PAYMENT_MODES } from "@/lib/mockData";

export default function AllSalesReportPage() {
  const { sales } = useApp();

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

  const totalAmount = useMemo(
    () => filteredSales.reduce((sum, s) => sum + s.total, 0),
    [filteredSales]
  );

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
      `Count: ${filteredSales.length}`,
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      totalAmount.toFixed(2),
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#14132E]">
            All Sales Report
          </h1>
          <p className="text-xs text-[#5A5D76]">
            Filter, export to Excel, and print complete sales records
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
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
            Print Report
          </button>
        </div>
      </div>

      <section className="rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs sm:p-6">
        <div className="no-print mb-4 flex items-center gap-2">
          <Search className="h-4 w-4 text-[#312E7D]" />
          <h2 className="font-display text-base font-bold text-[#14132E]">Filter Sales</h2>
        </div>

        <div className="no-print mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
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

        {/* Summary Footer: Count & Total Amount */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F2F3F8] px-5 py-3.5 text-sm">
          <div>
            <span className="text-xs font-semibold text-[#5A5D76] uppercase">
              Total Sales Count:{" "}
            </span>
            <span className="font-display text-base font-extrabold text-[#14132E]">
              {filteredSales.length}
            </span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#5A5D76] uppercase">
              Total Amount:{" "}
            </span>
            <span className="font-display text-lg font-extrabold text-[#312E7D]">
              ${totalAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
