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
    setSales((prev) => [sale, ...prev]);
  };

  const deleteSale = (id: string) => {
    setSales((prev) => prev.filter((s) => s.id !== id));
  };

  const addTransaction = (tx: TransactionRecord) => {
    setTransactions((prev) => [tx, ...prev]);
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
