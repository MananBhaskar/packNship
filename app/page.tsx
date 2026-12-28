"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  CreditCard,
  DollarSign,
  FileText,
  Package,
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
    accent: "bg-[#FFD21F] text-[#14132E]",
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

  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const totalShipments = sales.reduce((sum, s) => sum + s.totalQuantity, 0);
  const totalReceivable = customers.reduce((sum, c) => sum + c.balance, 0);

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#0C0B26] via-[#16153F] to-[#312E7D] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-block rounded-full bg-[#FFD21F]/20 px-3 py-1 text-xs font-bold tracking-wider text-[#FFD21F] uppercase">
              Pack &amp; Ship Courier Inc • 2026
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Welcome back, <span className="text-[#FFD21F]">Pack &amp; Ship</span>
            </h1>
            <p className="mt-1 max-w-xl text-sm text-white/75">
              Manage courier sales, tracking numbers, customer accounts, inventory, and tax reports from one unified portal.
            </p>
          </div>
          <Link
            href="/sales"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FFD21F] px-6 py-3 font-display text-sm font-bold text-[#14132E] shadow-md transition hover:bg-[#f0c20d]"
          >
            <ShoppingCart className="h-4 w-4" />
            New Sale Entry
          </Link>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#312E7D]/30 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#5A5D76] uppercase">
              Total Sales
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#312E7D]/10 text-[#312E7D]">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#14132E]">
            ${totalRevenue.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-[#5A5D76]">{sales.length} invoices recorded</div>
        </div>

        <div className="rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#2287C8]/40 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#5A5D76] uppercase">
              Items / Parcels Sold
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2287C8]/15 text-[#2287C8]">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#14132E]">
            {totalShipments}
          </div>
          <div className="mt-1 text-xs text-[#5A5D76]">{items.length} active catalog items</div>
        </div>

        <div className="rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#FFD21F] hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#5A5D76] uppercase">
              Store Receivables
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFD21F]/30 text-[#14132E]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#14132E]">
            ${totalReceivable.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-[#5A5D76]">Open customer balances</div>
        </div>

        <div className="rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#312E7D]/30 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#5A5D76] uppercase">
              Customers
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#312E7D]/10 text-[#312E7D]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold text-[#14132E]">
            {customers.length}
          </div>
          <div className="mt-1 text-xs text-[#5A5D76]">Registered accounts</div>
        </div>
      </section>

      {/* Quick Links */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#14132E]">Quick Links</h2>
          <span className="text-xs text-[#5A5D76]">Most-used POS &amp; Report workflows</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.title}
              href={link.href}
              className="group flex items-center justify-between rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#312E7D]/40 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${link.accent}`}
                >
                  {link.icon}
                </div>
                <div>
                  <div className="font-display text-base font-bold text-[#14132E] group-hover:text-[#312E7D]">
                    {link.title}
                  </div>
                  <div className="text-xs text-[#5A5D76]">{link.subtitle}</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#5A5D76] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#312E7D]" />
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Sales */}
      <section className="rounded-[24px] border border-[#DFE2EC] bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#14132E]">Recent Sales</h2>
          <Link
            href="/sales"
            className="text-xs font-semibold text-[#2287C8] hover:underline"
          >
            View all in Sales POS →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE2EC] text-xs font-bold tracking-wider text-[#5A5D76] uppercase">
                <th className="pb-3 pr-4">Invoice</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Payment</th>
                <th className="pb-3 pr-4">Qty</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE2EC]/60">
              {sales.slice(0, 5).map((sale) => (
                <tr key={sale.id} className="transition-colors duration-200 hover:bg-[#F2F3F8]/80">
                  <td className="py-3 pr-4 font-semibold text-[#312E7D]">{sale.invoiceNo}</td>
                  <td className="py-3 pr-4 text-[#5A5D76]">{sale.date}</td>
                  <td className="py-3 pr-4 font-medium text-[#14132E]">{sale.customerName}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#F2F3F8] px-2.5 py-1 text-xs font-semibold text-[#14132E]">
                      {sale.paymentMode}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-[#5A5D76]">{sale.totalQuantity}</td>
                  <td className="py-3 text-right font-bold text-[#14132E]">
                    ${sale.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
