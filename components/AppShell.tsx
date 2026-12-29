"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Database,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plane,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useApp } from "./AuthProvider";

interface NavItem {
  label: string;
  href: string;
}

interface NavGroup {
  title: string;
  icon: React.ReactNode;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Master",
    icon: <Database className="h-4 w-4" />,
    items: [
      { label: "Company", href: "/master/company" },
      { label: "Customers", href: "/master/customers" },
      { label: "Expenses Head", href: "/master/expenses-head" },
      { label: "Item Category", href: "/master/item-category" },
      { label: "Items", href: "/master/items" },
      { label: "Supplier", href: "/master/supplier" },
      { label: "Tax Type", href: "/master/tax-type" },
    ],
  },
  {
    title: "Reports",
    icon: <BarChart3 className="h-4 w-4" />,
    items: [
      { label: "All Sales", href: "/reports/all-sales" },
      { label: "Ledger", href: "/reports/ledger" },
      { label: "Payment Wise Summary", href: "/reports/payment-summary" },
      { label: "Sale Item Detail", href: "/reports/sale-item-detail" },
      { label: "Sale Item Summary", href: "/reports/sale-item-summary" },
      { label: "Sale Tax Summary", href: "/reports/sale-tax-summary" },
      { label: "Stock Balance", href: "/reports/stock-balance" },
      { label: "Stock Ledger", href: "/reports/stock-ledger" },
    ],
  },
  {
    title: "Transactions",
    icon: <CreditCard className="h-4 w-4" />,
    items: [
      { label: "Expenses", href: "/transactions/expenses" },
      { label: "Purchase", href: "/transactions/purchase" },
      { label: "Sales", href: "/sales" },
    ],
  },
];

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 overflow-hidden">
      <img
        src="/logo-dark.webp"
        alt="Pack & Ship Courier"
        className={`w-auto shrink-0 object-contain transition-all duration-300 ${
          compact ? "h-9" : "h-11"
        }`}
      />
      <div
        className={`leading-tight whitespace-nowrap transition-all duration-300 ease-in-out ${
          compact ? "w-0 opacity-0" : "w-auto opacity-100"
        }`}
      >
        <div className="font-display text-sm font-extrabold tracking-wide text-white uppercase">
          Pack &amp; Ship
        </div>
        <div className="text-[10px] font-semibold tracking-widest text-[#FFD21F] uppercase">
          Admin Portal
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isReady, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  const [sidebarSearch, setSidebarSearch] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Master: false,
    Reports: false,
    Transactions: false,
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  const handleLogout = () => {
    setProfileMenuOpen(false);
    setSigningOut(true);
    setTimeout(() => {
      logout();
      router.push("/login");
      setSigningOut(false);
    }, 350);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    if (!user && pathname !== "/login") {
      router.replace("/login");
    } else if (user && pathname === "/login") {
      router.replace("/");
    }
  }, [isReady, user, pathname, router]);

  if (!mounted || !isReady || signingOut) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#0C0B26] text-white">
        <img
          src="/logo-dark.webp"
          alt="Pack & Ship Courier"
          className="h-14 w-auto animate-pulse object-contain"
        />
        <div className="mt-4 h-1 w-24 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#FFD21F]" />
        </div>
      </div>
    );
  }

  if (pathname === "/login") {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const q = sidebarSearch.trim().toLowerCase();

  const collapsed = !sidebarOpen;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0C0B26] via-[#16153F] to-[#312E7D] text-white">
      {/* Brand Header */}
      <div
        className={`flex items-center border-b border-white/10 py-4 ${
          collapsed ? "justify-center px-2" : "justify-between px-5"
        }`}
      >
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <BrandLogo compact={collapsed} />
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Sidebar Search (hidden when collapsed) */}
      {!collapsed && (
        <div className="px-4 pt-4 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder="Search menu..."
              className="w-full rounded-full border border-white/15 bg-[#16153F] py-2 pl-9 pr-3 text-xs text-white placeholder-white/45 outline-none focus:border-[#FFD21F]"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden scroll-smooth px-3 py-3">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          title="Dashboard"
          className={`flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
            pathname === "/"
              ? "bg-[#FFD21F] text-[#14132E] shadow-sm"
              : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          <span
            className={`transition-all duration-300 ease-in-out ${
              collapsed ? "w-0 opacity-0 overflow-hidden" : "w-auto opacity-100"
            }`}
          >
            Dashboard
          </span>
        </Link>

        <Link
          href="/sales"
          onClick={() => setMobileOpen(false)}
          title="Sales POS"
          className={`flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
            pathname === "/sales"
              ? "bg-[#FFD21F] text-[#14132E] shadow-sm"
              : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          <ShoppingCart className="h-4 w-4 shrink-0" />
          <span
            className={`transition-all duration-300 ease-in-out ${
              collapsed ? "w-0 opacity-0 overflow-hidden" : "w-auto opacity-100"
            }`}
          >
            Sales POS
          </span>
        </Link>

        <div className="my-2 border-t border-white/10" />

        {NAV_GROUPS.map((group) => {
          const filteredItems = group.items.filter((item) =>
            item.label.toLowerCase().includes(q)
          );
          if (q && filteredItems.length === 0) return null;

          const isOpen = q ? true : openGroups[group.title];

          return (
            <div key={group.title} className="space-y-1">
              <button
                onClick={() => {
                  if (collapsed) {
                    setSidebarOpen(true);
                    setOpenGroups((prev) => ({ ...prev, [group.title]: true }));
                  } else {
                    toggleGroup(group.title);
                  }
                }}
                title={group.title}
                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-xs font-bold tracking-wider text-white/60 uppercase whitespace-nowrap transition-all duration-300 hover:bg-white/5 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <span className="shrink-0">{group.icon}</span>
                  <span
                    className={`transition-all duration-300 ease-in-out ${
                      collapsed ? "w-0 opacity-0 overflow-hidden" : "w-auto opacity-100"
                    }`}
                  >
                    {group.title}
                  </span>
                </span>
                <span
                  className={`transition-all duration-300 ${
                    collapsed ? "w-0 opacity-0 overflow-hidden" : "opacity-100"
                  }`}
                >
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200" />
                  )}
                </span>
              </button>

              {!collapsed && (
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-0.5 pl-2 pb-1">
                      {filteredItems.map((item) => {
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href + item.label}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition ${
                              active
                                ? "bg-white text-[#14132E] font-semibold shadow-sm"
                                : "text-white/75 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                active ? "bg-[#312E7D]" : "bg-[#2287C8]"
                              }`}
                            />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-white/10 p-3">
        <div
          className={`flex items-center rounded-2xl bg-[#16153F] py-2.5 ${
            collapsed ? "justify-center px-2" : "justify-between px-3.5"
          }`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#312E7D] text-[#FFD21F]">
                <User className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">{user}</div>
                <div className="text-[11px] text-white/55">Store Admin</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Sign out"
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-[#FFD21F]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F2F3F8] lg:h-screen lg:overflow-hidden print:min-h-0 print:h-auto print:overflow-visible print:bg-white">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden shrink-0 overflow-hidden transition-all duration-300 ease-in-out lg:sticky lg:top-0 lg:block lg:h-screen ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="h-full w-full">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      <div
        className={`no-print fixed inset-0 z-50 flex transition-opacity duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={`relative z-10 w-64 transform transition-transform duration-300 ease-in-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarContent}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col scroll-smooth lg:h-screen lg:overflow-y-auto print:h-auto print:overflow-visible">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-[#DFE2EC] bg-white/95 px-4 py-3 shadow-2xs backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#DFE2EC] p-2 text-[#14132E] hover:bg-[#F2F3F8] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="hidden rounded-xl border border-[#DFE2EC] p-2 text-[#14132E] transition hover:bg-[#F2F3F8] lg:inline-flex"
              title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>
            <div className="flex items-center gap-2 text-sm text-[#5A5D76]">
              <Package className="h-4 w-4 text-[#312E7D]" />
              <span className="font-semibold text-[#14132E]">Pack &amp; Ship Courier Inc</span>
              <span className="hidden sm:inline text-[#DFE2EC]">/</span>
              <span className="hidden sm:inline capitalize">
                {pathname === "/" ? "Dashboard" : pathname.replaceAll("/", " • ").replace(/^ • /, "")}
              </span>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-full border border-[#E4E7F0] bg-[#F4F6FA] py-1 pl-1.5 pr-3 text-left transition hover:border-[#312E7D]/30 hover:bg-white"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#312E7D] text-xs font-bold text-[#FFD21F]">
                PS
              </div>
              <div className="hidden leading-tight sm:block">
                <div className="text-xs font-bold text-[#1E2038]">{user}</div>
                <div className="text-[10px] text-[#646A82]">Store Admin</div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-[#646A82]" />
            </button>

            <div
              className={`absolute right-0 mt-2 w-48 origin-top-right overflow-hidden rounded-2xl border border-[#E4E7F0] bg-white py-1.5 shadow-xl transition-all duration-200 ease-out ${
                profileMenuOpen
                  ? "pointer-events-auto scale-100 opacity-100"
                  : "pointer-events-none scale-95 opacity-0"
              }`}
            >
              <Link
                href="/profile"
                onClick={() => setProfileMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#1E2038] hover:bg-[#F4F6FA]"
              >
                <User className="h-4 w-4 text-[#312E7D]" />
                Admin Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 print:p-0">{children}</main>
      </div>
    </div>
  );
}
