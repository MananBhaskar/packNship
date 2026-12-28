"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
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

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("packnship_user") : null;
    if (saved) setUser(saved);
    setIsReady(true);
  }, []);

  const login = (username: string, password: string) => {
    if (username.trim().toLowerCase() === "packnship" && password === "packnship") {
      setUser("packnship");
      localStorage.setItem("packnship_user", "packnship");
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("packnship_user");
  };

  const addSale = (sale: SaleRecord) => {
    setSales((prev) => {
      const nextSales = [sale, ...prev];
      const totalShipmentsForCustomer = nextSales
        .filter((s) => s.customerName.toLowerCase() === sale.customerName.toLowerCase())
        .reduce((sum, s) => sum + s.totalQuantity, 0);

      if (totalShipmentsForCustomer > 5) {
        setCustomers((prevCust) => {
          const exists = prevCust.some(
            (c) => c.name.toLowerCase() === sale.customerName.toLowerCase()
          );
          if (exists) return prevCust;
          return [
            {
              id: Math.random().toString(36).slice(2, 9),
              name: sale.customerName,
              mobile: sale.mobile || "—",
              email: sale.email || "—",
              city: "—",
              balance: sale.paymentMode === "Store Account" ? sale.total : 0,
            },
            ...prevCust,
          ];
        });
      }
      return nextSales;
    });
  };

  const updateSale = (sale: SaleRecord) => {
    setSales((prev) => prev.map((s) => (s.id === sale.id ? sale : s)));
  };

  const deleteSale = (id: string) => {
    setSales((prev) => prev.filter((s) => s.id !== id));
  };

  const addTransaction = (tx: TransactionRecord) => {
    setTransactions((prev) => [tx, ...prev]);
  };

  const updateTransaction = (tx: TransactionRecord) => {
    setTransactions((prev) => prev.map((t) => (t.id === tx.id ? tx : t)));
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useApp must be used inside AuthProvider");
  return ctx;
}
