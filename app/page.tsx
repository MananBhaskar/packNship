"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  DollarSign,
  FileText,
  Package,
  Plus,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { useApp } from "@/components/AuthProvider";

const QUICK_LINKS = [
  {
    title: "Sales",
    subtitle: "Create new POS invoice & tracking",
    href: "/sales",
    icon: <ShoppingCart className="h-5 w-5" />,
    accent: "bg-[#FFD21F] text-[#1E2038]",
  },
  {
    title: "Sale Item Detail",
    subtitle: "Line-by-line shipment & item report",
    href: "/reports/sale-item-detail",
    icon: <FileText className="h-5 w-5" />,
    accent: "bg-[#312E7D] text-white",
  },
  {
    title: "Sale Tax Summary",
    subtitle: "HST / GST collected breakdown",
    href: "/reports/sale-tax-summary",
    icon: <Receipt className="h-5 w-5" />,
    accent: "bg-[#2287C8] text-white",
  },
  {
    title: "Payment Wise Summary",
    subtitle: "Totals by Cash, Card, E-Transfer",
    href: "/reports/payment-summary",
    icon: <BarChart3 className="h-5 w-5" />,
    accent: "bg-[#2287C8] text-white",
  },
  {
    title: "Sale Item Summary",
    subtitle: "Top-selling courier & box items",
    href: "/reports/sale-item-summary",
    icon: <Package className="h-5 w-5" />,
    accent: "bg-[#312E7D] text-white",
  },
];

export default function DashboardPage() {
  const { sales, customers, items } = useApp();
  const [period, setPeriod] = useState<"All" | "Month" | "Week">("All");

  const filteredSales = useMemo(() => {
    if (period === "All") return sales;
    const now = new Date("2026-12-28");
    const days = period === "Week" ? 7 : 30;
    const cutoff = new Date(now.getTime() - days * 86400000).toISOString().slice(0, 10);
    return sales.filter((s) => s.date >= cutoff);
  }, [sales, period]);

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
  const totalShipments = filteredSales.reduce((sum, s) => sum + s.totalQuantity, 0);
  const totalReceivable = customers.reduce((sum, c) => sum + c.balance, 0);

  const itemBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredSales) {
      for (const it of s.items) {
        map.set(it.itemName, (map.get(it.itemName) || 0) + it.quantity);
      }
    }
    const entries = Array.from(map.entries())
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
    const maxQty = Math.max(1, ...entries.map((e) => e.qty));
    return entries.map((e) => ({
      ...e,
      pct: Math.round((e.qty / Math.max(1, totalShipments)) * 100),
      barPct: Math.round((e.qty / maxQty) * 100),
    }));
  }, [filteredSales, totalShipments]);

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Top Greeting & Period Controls */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-xs font-semibold text-[#646A82]">
            Pack &amp; Ship Courier Inc • POS &amp; Admin Portal
          </div>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#1E2038] sm:text-3xl">
            Welcome back, <span className="text-[#312E7D]">Pack &amp; Ship</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full border border-[#E4E7F0] bg-white p-1 shadow-2xs">
            {(["All", "Month", "Week"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  period === p
                    ? "bg-[#312E7D] text-white shadow-xs"
                    : "text-[#646A82] hover:text-[#1E2038]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <Link
            href="/sales"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD21F] px-5 py-2.5 font-display text-xs font-bold text-[#1E2038] shadow-sm transition hover:bg-[#f0c20d]"
          >
            <Plus className="h-4 w-4" />
            New Sale Entry
          </Link>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-[#E4E7F0] border-t-4 border-t-[#312E7D] bg-gradient-to-br from-white to-[#312E7D]/[0.04] p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#646A82] uppercase">
              Total Sales
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#312E7D] text-white shadow-xs">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#312E7D]">
            ${totalRevenue.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-[#646A82]">
            {filteredSales.length} invoices recorded
          </div>
        </div>

        <div className="rounded-[24px] border border-[#E4E7F0] border-t-4 border-t-[#2287C8] bg-gradient-to-br from-white to-[#2287C8]/[0.05] p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#646A82] uppercase">
              Items / Parcels Sold
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2287C8] text-white shadow-xs">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#1E2038]">
            {totalShipments}
          </div>
          <div className="mt-1 text-xs text-[#646A82]">
            {items.length} active catalog items
          </div>
        </div>

        <div className="rounded-[24px] border border-[#E4E7F0] border-t-4 border-t-[#FFD21F] bg-gradient-to-br from-white to-[#FFD21F]/[0.08] p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#646A82] uppercase">
              Store Receivables
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFD21F] text-[#1E2038] shadow-xs">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#1E2038]">
            ${totalReceivable.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-[#646A82]">Open customer balances</div>
        </div>

        <div className="rounded-[24px] border border-[#E4E7F0] border-t-4 border-t-[#16153F] bg-gradient-to-br from-white to-[#16153F]/[0.04] p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#646A82] uppercase">
              Customers
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#16153F] text-[#FFD21F] shadow-xs">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#1E2038]">
            {customers.length}
          </div>
          <div className="mt-1 text-xs text-[#646A82]">Registered accounts</div>
        </div>
      </section>

      {/* Main Split: Recent Sales + Shipments by Item */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col justify-between rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs lg:col-span-2">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#1E2038]">Recent Sales</h2>
              <span className="rounded-full bg-[#F4F6FA] px-2.5 py-1 text-[11px] font-semibold text-[#646A82]">
                {period}
              </span>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E7F0] text-xs font-bold tracking-wider text-[#646A82] uppercase">
                  <th className="pb-3 pr-4">Invoice</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Payment</th>
                  <th className="pb-3 pr-4">Qty</th>
                  <th className="pb-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7F0]/60">
                {filteredSales.slice(0, 5).map((sale) => (
                  <tr
                    key={sale.id}
                    className="transition-colors duration-200 hover:bg-[#F4F6FA]/80"
                  >
                    <td className="py-3 pr-4 font-semibold text-[#312E7D]">
                      {sale.invoiceNo}
                    </td>
                    <td className="py-3 pr-4 text-[#646A82]">{sale.date}</td>
                    <td className="py-3 pr-4 font-medium text-[#1E2038]">
                      {sale.customerName}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-[#F4F6FA] px-2.5 py-1 text-xs font-semibold text-[#1E2038]">
                        {sale.paymentMode}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#646A82]">{sale.totalQuantity}</td>
                    <td className="py-3 text-right font-bold text-[#1E2038]">
                      ${sale.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
                {filteredSales.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[#646A82]">
                      No sales recorded in this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </div>

          <Link
            href="/reports/all-sales"
            className="mt-5 block rounded-full border border-[#E4E7F0] py-2 text-center text-xs font-bold text-[#312E7D] transition hover:bg-[#F4F6FA]"
          >
            View all sales →
          </Link>
        </div>

        {/* Shipments by Item */}
        <div className="flex flex-col justify-between rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#1E2038]">
                Shipments by Item
              </h2>
              <span className="rounded-full bg-[#F4F6FA] px-2.5 py-1 text-[11px] font-semibold text-[#646A82]">
                {period}
              </span>
            </div>
            <p className="mb-4 text-xs text-[#646A82]">
              {totalShipments} total units across {filteredSales.length} sales
            </p>

            <div className="space-y-3">
              {itemBreakdown.map((row) => (
                <div key={row.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2 font-medium text-[#1E2038]">
                      {row.name}
                    </span>
                    <span className="shrink-0 font-bold text-[#312E7D]">
                      {row.qty} ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F6FA]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#312E7D] to-[#2287C8] transition-all duration-500"
                      style={{ width: `${row.barPct}%` }}
                    />
                  </div>
                </div>
              ))}
              {itemBreakdown.length === 0 && (
                <p className="py-6 text-center text-xs text-[#646A82]">
                  No shipments in this period.
                </p>
              )}
            </div>
          </div>

          <Link
            href="/reports/sale-item-summary"
            className="mt-5 block rounded-full border border-[#E4E7F0] py-2 text-center text-xs font-bold text-[#312E7D] transition hover:bg-[#F4F6FA]"
          >
            View details →
          </Link>
        </div>
      </section>

      {/* Quick Links */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#1E2038]">Quick Links</h2>
          <span className="text-xs text-[#646A82]">Most-used POS &amp; Report workflows</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.title}
              href={link.href}
              className="group flex items-center justify-between rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#312E7D]/40 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${link.accent}`}
                >
                  {link.icon}
                </div>
                <div>
                  <div className="font-display text-base font-bold text-[#1E2038] group-hover:text-[#312E7D]">
                    {link.title}
                  </div>
                  <div className="text-xs text-[#646A82]">{link.subtitle}</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#646A82] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#312E7D]" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
