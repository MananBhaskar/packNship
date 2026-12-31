"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Printer, Search, Trash2, X } from "lucide-react";
import { useApp } from "@/components/AuthProvider";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { PAYMENT_MODES, PaymentMode, SaleLineItem, SaleRecord } from "@/lib/mockData";

function createEmptyRow(): SaleLineItem {
  return {
    id: Math.random().toString(36).slice(2, 9),
    itemName: "",
    company: "DHL",
    tag: "",
    trackingNumber: "",
    quantity: 1,
    rate: 0,
    discountPct: 0,
    gstPct: 13,
  };
}

export default function SalesPage() {
  const { sales, addSale, deleteSale, items, companies, customers, taxTypes } = useApp();

  // Entry form state
  const [date, setDate] = useState(() =>
    new Date().toLocaleDateString("en-CA", { timeZone: "America/Edmonton" })
  );
  const [mobile, setMobile] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("Cash");
  const [receiver, setReceiver] = useState("");
  const [taxRegion, setTaxRegion] = useState("Ontario (ON)");
  const [rows, setRows] = useState<SaleLineItem[]>([createEmptyRow()]);
  const [savedBanner, setSavedBanner] = useState("");

  // History filter state
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filterCustomer, setFilterCustomer] = useState("");
  const [filterTracking, setFilterTracking] = useState("");
  const [filterReceiver, setFilterReceiver] = useState("");
  const [filterMobile, setFilterMobile] = useState("");
  const [filterPayment, setFilterPayment] = useState("");

  // Print modal
  const [printSale, setPrintSale] = useState<SaleRecord | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const totals = useMemo(() => {
    let totalQuantity = 0;
    let subTotal = 0;
    let taxTotal = 0;

    for (const r of rows) {
      const qty = Number(r.quantity) || 0;
      const rate = Number(r.rate) || 0;
      const dis = Number(r.discountPct) || 0;
      const gst = Number(r.gstPct) || 0;
      const lineNet = qty * rate * (1 - dis / 100);
      const lineTax = lineNet * (gst / 100);
      totalQuantity += qty;
      subTotal += lineNet;
      taxTotal += lineTax;
    }

    return {
      totalQuantity,
      subTotal,
      taxTotal,
      total: subTotal + taxTotal,
    };
  }, [rows]);

  const applyTaxRate = (regionNameOrCode: string) => {
    const q = regionNameOrCode.trim().toLowerCase();
    if (!q) return;
    const match = taxTypes
      .filter((t) => t.status === "Active")
      .find(
      (t) =>
        t.name.toLowerCase() === q ||
        (t.code && t.code.toLowerCase() === q) ||
        t.name.toLowerCase().includes(q)
    );
    if (match && match.rateOrPct) {
      const pct = parseFloat(match.rateOrPct.replace("%", ""));
      if (!Number.isNaN(pct)) {
        setTaxRegion(match.name);
        setRows((prev) => prev.map((r) => ({ ...r, gstPct: pct })));
      }
    }
  };

  const handleCustomerSelect = (name: string) => {
    setCustomerName(name);
    const match = customers.find((c) => c.name === name);
    if (match) {
      setMobile(match.mobile);
      setEmail(match.email);
    }
  };

  const updateRow = (index: number, patch: Partial<SaleLineItem>) => {
    setRows((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        const updated = { ...row, ...patch };
        if (patch.itemName !== undefined) {
          const catalogItem = items.find((i) => i.name === patch.itemName);
          if (catalogItem) {
            updated.company = catalogItem.company;
            updated.rate = catalogItem.rate;
          }
          // Read GST % from Tax Type Master
          const itemLower = patch.itemName.toLowerCase();
          const matchedTax = taxTypes.find(
            (t) =>
              itemLower.includes(t.name.toLowerCase()) ||
              (t.code && itemLower.includes(t.code.toLowerCase()))
          );
          if (matchedTax && matchedTax.rateOrPct) {
            const pct = parseFloat(matchedTax.rateOrPct.replace("%", ""));
            if (!Number.isNaN(pct)) updated.gstPct = pct;
          }
        }
        return updated;
      })
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validRows = rows.filter((r) => r.itemName.trim() !== "");
    if (!customerName.trim() || validRows.length === 0) return;

    const newSale: SaleRecord = {
      id: Math.random().toString(36).slice(2, 9),
      invoiceNo: `INV-2026-${1042 + sales.length}`,
      date,
      mobile,
      customerName: customerName.trim(),
      email,
      paymentMode,
      receiver,
      items: validRows,
      totalQuantity: totals.totalQuantity,
      subTotal: Number(totals.subTotal.toFixed(2)),
      taxTotal: Number(totals.taxTotal.toFixed(2)),
      total: Number(totals.total.toFixed(2)),
    };

    addSale(newSale);
    setSavedBanner(`Saved ${newSale.invoiceNo} ($${newSale.total.toFixed(2)})`);
    setTimeout(() => setSavedBanner(""), 3500);
    handleReset();
  };

  const handleReset = () => {
    setDate(new Date().toLocaleDateString("en-CA", { timeZone: "America/Edmonton" }));
    setMobile("");
    setCustomerName("");
    setEmail("");
    setPaymentMode("Cash");
    setReceiver("");
    setRows([createEmptyRow()]);
  };

  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      if (fromDate && s.date < fromDate) return false;
      if (toDate && s.date > toDate) return false;
      if (filterCustomer && !s.customerName.toLowerCase().includes(filterCustomer.toLowerCase()))
        return false;
      if (filterMobile && !s.mobile.toLowerCase().includes(filterMobile.toLowerCase()))
        return false;
      if (filterReceiver && !s.receiver.toLowerCase().includes(filterReceiver.toLowerCase()))
        return false;
      if (filterPayment && s.paymentMode !== filterPayment) return false;
      if (
        filterTracking &&
        !s.items.some((it) =>
          it.trackingNumber.toLowerCase().includes(filterTracking.toLowerCase())
        )
      )
        return false;
      return true;
    });
  }, [sales, fromDate, toDate, filterCustomer, filterMobile, filterReceiver, filterPayment, filterTracking]);

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E2038]">Sales POS</h1>
          <p className="text-xs text-[#646A82]">
            Create multi-item courier &amp; packaging invoices with tracking numbers
          </p>
        </div>
        {savedBanner && (
          <div className="rounded-full bg-[#312E7D] px-4 py-2 text-xs font-bold text-[#FFD21F] shadow-sm">
            {savedBanner}
          </div>
        )}
      </div>

      {/* Sales Entry Form */}
      <form
        onSubmit={handleSave}
        className="no-print rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
              Customer Name
            </label>
            <input
              list="customer-list"
              value={customerName}
              onChange={(e) => handleCustomerSelect(e.target.value)}
              placeholder="Select or type customer..."
              className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
              required
            />
            <datalist id="customer-list">
              {customers.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">Mobile</label>
            <input
              type="tel"
              minLength={7}
              maxLength={15}
              pattern="[0-9+\-\s()]{7,15}"
              title="Enter a valid 7–15 digit phone number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="416-555-0100"
              className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">E-Mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@email.com"
              className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
              Payment Mode
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
            >
              {PAYMENT_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
              Receiver / Destination
            </label>
            <input
              type="text"
              value={receiver}
              onChange={(e) => {
                setReceiver(e.target.value);
                applyTaxRate(e.target.value);
              }}
              placeholder="Receiver name & city/province (e.g. ON, BC)"
              className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
              Tax Region
            </label>
            <select
              value={taxRegion}
              onChange={(e) => applyTaxRate(e.target.value)}
              className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
            >
              {taxTypes.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name} ({t.rateOrPct || "0%"})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Line Items Cards (< md) */}
        <div className="mt-6 space-y-3 md:hidden">
          {rows.map((row, idx) => {
            const net = row.quantity * row.rate * (1 - row.discountPct / 100);
            return (
              <div
                key={row.id}
                className="space-y-3 rounded-2xl border border-[#E4E7F0] bg-[#F4F6FA]/50 p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[#312E7D]">
                    Item #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setRows((prev) =>
                        prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                      )
                    }
                    className="rounded-lg p-1 text-red-500 hover:bg-red-50"
                    title="Delete Row"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">Item Name</label>
                    <select
                      value={row.itemName}
                      onChange={(e) => updateRow(idx, { itemName: e.target.value })}
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#312E7D]"
                      required
                    >
                      <option value="">Select item...</option>
                      {items
                        .filter((it) => it.status !== "Inactive")
                        .map((it) => (
                        <option key={it.id} value={it.name}>
                          {it.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">Company</label>
                    <select
                      value={row.company}
                      onChange={(e) => updateRow(idx, { company: e.target.value })}
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#312E7D]"
                    >
                      {companies
                        .filter((c) => c.status === "Active")
                        .map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">Tracking No.</label>
                    <input
                      type="text"
                      value={row.trackingNumber}
                      onChange={(e) => updateRow(idx, { trackingNumber: e.target.value })}
                      placeholder="Tracking #"
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#312E7D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">Tag</label>
                    <input
                      type="text"
                      value={row.tag}
                      onChange={(e) => updateRow(idx, { tag: e.target.value })}
                      placeholder="Tag"
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#312E7D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={row.quantity}
                      onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">Rate</label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={row.rate}
                      onChange={(e) => updateRow(idx, { rate: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">Dis.%</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={row.discountPct}
                      onChange={(e) => updateRow(idx, { discountPct: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#646A82]">GST %</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={row.gstPct}
                      onChange={(e) => updateRow(idx, { gstPct: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#E4E7F0] bg-white px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                    />
                  </div>
                </div>

                <div className="flex justify-end border-t border-[#E4E7F0] pt-2 text-sm font-bold text-[#1E2038]">
                  Amount: ${net.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Line Items Grid (>= md) */}
        <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-[#E4E7F0] md:block">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead className="bg-[#16153F] text-white">
              <tr>
                <th className="px-3 py-2.5">S.No</th>
                <th className="px-3 py-2.5">Item Name</th>
                <th className="px-3 py-2.5">Company</th>
                <th className="px-3 py-2.5">Tag</th>
                <th className="px-3 py-2.5">Tracking No.</th>
                <th className="w-20 px-3 py-2.5">Qty</th>
                <th className="w-24 px-3 py-2.5">Rate</th>
                <th className="w-20 px-3 py-2.5">Dis.%</th>
                <th className="w-20 px-3 py-2.5">GST %</th>
                <th className="w-24 px-3 py-2.5 text-right">Amount</th>
                <th className="w-12 px-3 py-2.5 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7F0] bg-white">
              {rows.map((row, idx) => {
                const net = row.quantity * row.rate * (1 - row.discountPct / 100);
                return (
                  <tr key={row.id}>
                    <td className="px-3 py-2 font-semibold text-[#646A82]">{idx + 1}</td>
                    <td className="px-2 py-1.5">
                      <select
                        value={row.itemName}
                        onChange={(e) => updateRow(idx, { itemName: e.target.value })}
                        className="w-full rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                        required
                      >
                        <option value="">Select item...</option>
                        {items
                        .filter((it) => it.status !== "Inactive")
                        .map((it) => (
                          <option key={it.id} value={it.name}>
                            {it.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-1.5">
                      <select
                        value={row.company}
                        onChange={(e) => updateRow(idx, { company: e.target.value })}
                        className="w-full rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                      >
                        {companies
                        .filter((c) => c.status === "Active")
                        .map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.tag}
                        onChange={(e) => updateRow(idx, { tag: e.target.value })}
                        placeholder="Tag"
                        className="w-20 rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.trackingNumber}
                        onChange={(e) => updateRow(idx, { trackingNumber: e.target.value })}
                        placeholder="Tracking #"
                        className="w-32 rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={1}
                        value={row.quantity}
                        onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) })}
                        className="w-16 rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={row.rate}
                        onChange={(e) => updateRow(idx, { rate: Number(e.target.value) })}
                        className="w-20 rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={row.discountPct}
                        onChange={(e) => updateRow(idx, { discountPct: Number(e.target.value) })}
                        className="w-16 rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={row.gstPct}
                        onChange={(e) => updateRow(idx, { gstPct: Number(e.target.value) })}
                        className="w-16 rounded-lg border border-[#E4E7F0] px-2 py-1.5 text-xs outline-none focus:border-[#312E7D]"
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-[#1E2038]">
                      ${net.toFixed(2)}
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setRows((prev) =>
                            prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                          )
                        }
                        className="rounded-lg p-1 text-red-500 hover:bg-red-50"
                        title="Delete Row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Row Actions & Totals */}
        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRows((prev) => [...prev, createEmptyRow()])}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#312E7D] px-4 py-2 text-xs font-bold text-[#312E7D] transition hover:bg-[#312E7D] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Insert Row
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 rounded-2xl bg-[#F4F6FA] px-5 py-3 text-sm">
            <div>
              <span className="text-xs text-[#646A82]">Total Qty: </span>
              <span className="font-bold text-[#1E2038]">{totals.totalQuantity}</span>
            </div>
            <div>
              <span className="text-xs text-[#646A82]">Sub Total: </span>
              <span className="font-bold text-[#1E2038]">${totals.subTotal.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-xs text-[#646A82]">Tax: </span>
              <span className="font-bold text-[#1E2038]">${totals.taxTotal.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-xs text-[#646A82]">Total: </span>
              <span className="font-display text-lg font-extrabold text-[#312E7D]">
                ${totals.total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-[#E4E7F0] px-5 py-2.5 text-xs font-bold text-[#646A82] hover:bg-[#F4F6FA]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-[#FFD21F] px-7 py-2.5 font-display text-xs font-bold text-[#1E2038] shadow-sm transition hover:bg-[#f0c20d]"
          >
            Save Sale
          </button>
        </div>
      </form>

      {/* Search & History Table */}
      <section className="no-print rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-[#312E7D]" />
            <h2 className="font-display text-lg font-bold text-[#1E2038]">Sales History &amp; Search</h2>
          </div>
          <Link
            href="/reports/all-sales"
            className="rounded-full border border-[#E4E7F0] px-4 py-1.5 text-xs font-bold text-[#312E7D] transition hover:bg-[#F4F6FA]"
          >
            View all sales →
          </Link>
        </div>

        <div className="mb-5 grid grid-cols-2 items-end gap-3 sm:grid-cols-4 lg:grid-cols-7">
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
                  <td className="py-3 pr-4 text-xs text-[#646A82]">{s.receiver || "—"}</td>
                  <td className="py-3 pr-4 text-xs font-mono text-[#2287C8]">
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
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setPrintSale(s)}
                        className="rounded-lg bg-[#312E7D]/10 p-1.5 text-[#312E7D] hover:bg-[#312E7D] hover:text-white"
                        title="Print Tax Invoice"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setPendingDeleteId(s.id)}
                        className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-600 hover:text-white"
                        title="Delete Sale"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-[#646A82]">
                    No matching sales found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Print Tax Invoice Modal */}
      {printSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs print:static print:block print:bg-white print:p-0">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl print:max-h-none print:max-w-none print:overflow-visible print:rounded-none print:p-0 print:shadow-none">
            <div className="no-print mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Tax Invoice — {printSale.invoiceNo}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD21F] px-4 py-1.5 text-xs font-bold text-[#1E2038]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
                <button
                  onClick={() => setPrintSale(null)}
                  className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 text-xs text-[#1E2038] print:pt-12">
              <header>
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
                      Tax Invoice
                    </div>
                    <div className="mt-8 text-[10px] text-[#646A82]">{printSale.invoiceNo}</div>
                  </div>
                </div>

                <div className="mt-2 h-[2.5px] w-full bg-[#FFD21F]" />

                <div className="mt-3 grid grid-cols-3 gap-4 text-[10px]">
                  <div>
                    <div className="text-[9px] font-bold text-[#646A82] uppercase">Date</div>
                    <div className="mt-0.5 font-medium">{printSale.date}</div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold text-[#646A82] uppercase">Payment Mode</div>
                    <div className="mt-0.5 font-medium">{printSale.paymentMode}</div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold text-[#646A82] uppercase">Status</div>
                    <div className="mt-0.5 font-medium">
                      {printSale.paymentMode === "Store Account" ? "Outstanding" : "Paid"}
                    </div>
                  </div>
                </div>
              </header>

              <div className="bg-[#F4F6FA] px-4 py-3 text-[11px]">
                <div>
                  <span className="font-bold text-[#16153F]">Customer:</span>{" "}
                  {printSale.customerName} {printSale.mobile ? `(${printSale.mobile})` : ""}
                </div>
                {printSale.receiver && (
                  <div className="mt-0.5">
                    <span className="font-bold text-[#16153F]">Receiver:</span>{" "}
                    {printSale.receiver}
                  </div>
                )}
              </div>

              <table className="w-full border-collapse text-left text-[10.5px]">
                <thead>
                  <tr className="bg-[#16153F] text-white">
                    <th className="py-2 px-2.5">Item</th>
                    <th className="py-2 px-2.5">Tracking</th>
                    <th className="py-2 px-2.5 text-right">Qty</th>
                    <th className="py-2 px-2.5 text-right">Rate</th>
                    <th className="py-2 px-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7F0]">
                  {printSale.items.map((it) => (
                    <tr key={it.id}>
                      <td className="py-2 px-2.5 font-medium">{it.itemName}</td>
                      <td className="py-2 px-2.5 font-mono text-[#646A82]">
                        {it.trackingNumber || "—"}
                      </td>
                      <td className="py-2 px-2.5 text-right">{it.quantity}</td>
                      <td className="py-2 px-2.5 text-right">${it.rate.toFixed(2)}</td>
                      <td className="py-2 px-2.5 text-right font-semibold">
                        ${(it.quantity * it.rate * (1 - it.discountPct / 100)).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-[#E4E7F0] pt-3">
                <table className="w-full text-[11px]">
                  <tbody className="divide-y divide-[#E4E7F0]">
                    <tr>
                      <td className="py-1.5 text-[#646A82]">Sub Total</td>
                      <td className="py-1.5 text-right font-medium">
                        ${printSale.subTotal.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 text-[#646A82]">GST / HST</td>
                      <td className="py-1.5 text-right font-medium">
                        ${printSale.taxTotal.toFixed(2)}
                      </td>
                    </tr>
                    <tr className="font-bold text-[#16153F]">
                      <td className="py-2 text-sm">Total</td>
                      <td className="py-2 text-right text-sm">
                        ${printSale.total.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <footer className="border-t border-[#E4E7F0] pt-2 flex justify-between text-[9px] text-[#646A82]">
                <span>PACK &amp; SHIP COURIER INC. / Tax Invoice</span>
                <span>1</span>
              </footer>
            </div>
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
