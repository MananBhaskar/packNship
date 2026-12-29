"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import {
  INITIAL_CATEGORIES,
  INITIAL_COMPANIES,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSE_HEADS,
  INITIAL_ITEMS,
  INITIAL_SALES,
  INITIAL_SUPPLIERS,
  INITIAL_TAX_TYPES,
  INITIAL_TRANSACTIONS,
  MasterCustomer,
  MasterItem,
  MasterSimple,
  SaleRecord,
  TransactionRecord,
} from "@/lib/mockData";

interface AuthContextType {
  user: string | null;
  isReady: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  sales: SaleRecord[];
  addSale: (sale: SaleRecord) => void;
  updateSale: (sale: SaleRecord) => void;
  deleteSale: (id: string) => void;
  companies: MasterSimple[];
  setCompanies: React.Dispatch<React.SetStateAction<MasterSimple[]>>;
  customers: MasterCustomer[];
  setCustomers: React.Dispatch<React.SetStateAction<MasterCustomer[]>>;
  items: MasterItem[];
  setItems: React.Dispatch<React.SetStateAction<MasterItem[]>>;
  expenseHeads: MasterSimple[];
  setExpenseHeads: React.Dispatch<React.SetStateAction<MasterSimple[]>>;
  categories: MasterSimple[];
  setCategories: React.Dispatch<React.SetStateAction<MasterSimple[]>>;
  suppliers: MasterSimple[];
  setSuppliers: React.Dispatch<React.SetStateAction<MasterSimple[]>>;
  taxTypes: MasterSimple[];
  setTaxTypes: React.Dispatch<React.SetStateAction<MasterSimple[]>>;
  transactions: TransactionRecord[];
  addTransaction: (tx: TransactionRecord) => void;
  updateTransaction: (tx: TransactionRecord) => void;
  deleteTransaction: (id: string) => void;
  refreshFromDb: () => Promise<void>;
  showToast: (message: string, type?: "success" | "error") => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const [sales, setSales] = useState<SaleRecord[]>(INITIAL_SALES);
  const [companies, setCompanies] = useState<MasterSimple[]>(INITIAL_COMPANIES);
  const [customers, setCustomers] = useState<MasterCustomer[]>(INITIAL_CUSTOMERS);
  const [items, setItems] = useState<MasterItem[]>(INITIAL_ITEMS);
  const [expenseHeads, setExpenseHeads] = useState<MasterSimple[]>(INITIAL_EXPENSE_HEADS);
  const [categories, setCategories] = useState<MasterSimple[]>(INITIAL_CATEGORIES);
  const [suppliers, setSuppliers] = useState<MasterSimple[]>(INITIAL_SUPPLIERS);
  const [taxTypes, setTaxTypes] = useState<MasterSimple[]>(INITIAL_TAX_TYPES);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const refreshFromDb = async () => {
    try {
      const res = await fetch("/api/bootstrap");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.sales)) setSales(data.sales);
      if (Array.isArray(data.companies)) setCompanies(data.companies);
      if (Array.isArray(data.customers)) setCustomers(data.customers);
      if (Array.isArray(data.items)) setItems(data.items);
      if (Array.isArray(data.expenseHeads)) setExpenseHeads(data.expenseHeads);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.suppliers)) setSuppliers(data.suppliers);
      if (Array.isArray(data.taxTypes)) setTaxTypes(data.taxTypes);
      if (Array.isArray(data.transactions)) setTransactions(data.transactions);
    } catch {
      // Fallback to initial state if offline
    }
  };

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("packnship_user") : null;
    if (saved) setUser(saved);
    refreshFromDb().finally(() => setIsReady(true));
  }, []);

  const login = (username: string, password: string) => {
    const u = username.trim().toLowerCase();
    if (u === "packnship" && password === "packnship") {
      setUser("packnship");
      localStorage.setItem("packnship_user", "packnship");
      fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: u, password }),
      }).catch(() => {});
      refreshFromDb();
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("packnship_user");
  };

  const addSale = (sale: SaleRecord) => {
    setSales((prev) => [sale, ...prev]);
    fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sale),
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        showToast(`Sale ${sale.invoiceNo} saved`);
        return refreshFromDb();
      })
      .catch(() => showToast("Failed to save sale to database", "error"));
  };

  const updateSale = (sale: SaleRecord) => {
    setSales((prev) => prev.map((s) => (s.id === sale.id ? sale : s)));
    fetch(`/api/sales/${sale.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sale),
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        showToast(`Sale ${sale.invoiceNo} updated`);
      })
      .catch(() => showToast("Failed to update sale", "error"));
  };

  const deleteSale = (id: string) => {
    setSales((prev) => prev.filter((s) => s.id !== id));
    fetch(`/api/sales/${id}`, { method: "DELETE" })
      .then((res) => {
        if (!res.ok) throw new Error();
        showToast("Sale deleted", "error");
      })
      .catch(() => showToast("Failed to delete sale", "error"));
  };

  const addTransaction = (tx: TransactionRecord) => {
    setTransactions((prev) => [tx, ...prev]);
    fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tx),
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        showToast(`${tx.type} voucher ${tx.voucherNo} saved`);
        return refreshFromDb();
      })
      .catch(() => showToast("Failed to save voucher", "error"));
  };

  const updateTransaction = (tx: TransactionRecord) => {
    setTransactions((prev) => prev.map((t) => (t.id === tx.id ? tx : t)));
    fetch(`/api/transactions/${tx.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tx),
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        showToast(`Voucher ${tx.voucherNo} updated`);
      })
      .catch(() => showToast("Failed to update voucher", "error"));
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    fetch(`/api/transactions/${id}`, { method: "DELETE" })
      .then((res) => {
        if (!res.ok) throw new Error();
        showToast("Voucher deleted", "error");
      })
      .catch(() => showToast("Failed to delete voucher", "error"));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isReady,
        login,
        logout,
        sales,
        addSale,
        updateSale,
        deleteSale,
        companies,
        setCompanies,
        customers,
        setCustomers,
        items,
        setItems,
        expenseHeads,
        setExpenseHeads,
        categories,
        setCategories,
        suppliers,
        setSuppliers,
        taxTypes,
        setTaxTypes,
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        refreshFromDb,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          className={`no-print animate-fade-in-up fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border bg-white/95 px-4 py-3 text-xs font-semibold text-[#1E2038] shadow-2xl backdrop-blur-md ${
            toast.type === "error"
              ? "border-red-200 border-l-4 border-l-red-500"
              : "border-[#E4E7F0] border-l-4 border-l-emerald-500"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="rounded-full p-1 text-[#646A82] hover:bg-[#F4F6FA] hover:text-[#1E2038]"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useApp must be used inside AuthProvider");
  return ctx;
}
