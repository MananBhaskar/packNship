"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useApp } from "@/components/AuthProvider";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";

const ENTITY_TITLES: Record<string, string> = {
  company: "Company Master",
  customers: "Customers Master",
  "expenses-head": "Expenses Head Master",
  "item-category": "Item Category Master",
  items: "Items Master",
  supplier: "Supplier Master",
  "tax-type": "Tax Type Master",
};

export default function MasterEntityPage() {
  const params = useParams<{ entity: string }>();
  const entity = params?.entity || "company";
  const title = ENTITY_TITLES[entity] || "Master Data";

  const {
    sales,
    transactions,
    companies,
    setCompanies,
    customers,
    setCustomers,
    expenseHeads,
    setExpenseHeads,
    categories,
    setCategories,
    items,
    setItems,
    suppliers,
    setSuppliers,
    taxTypes,
    setTaxTypes,
  } = useApp();

  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<(() => void) | null>(null);
  const [name, setName] = useState("");
  const [codeOrMobile, setCodeOrMobile] = useState("");
  const [extra, setExtra] = useState("");
  const [rateOrPct, setRateOrPct] = useState("");

  // Edit modal state
  const [editModal, setEditModal] = useState<{
    id: string;
    name: string;
    code: string;
    details: string;
    rateOrPct: string;
  } | null>(null);

  const [editCustomerModal, setEditCustomerModal] = useState<{
    id: string;
    name: string;
    mobile: string;
    email: string;
    city: string;
    balance: string;
  } | null>(null);

  const [editItemModal, setEditItemModal] = useState<{
    id: string;
    code: string;
    name: string;
    category: string;
    company: string;
    rate: string;
    gstPct: string;
    stock: string;
  } | null>(null);

  const persistMaster = (
    method: "POST" | "PATCH" | "DELETE",
    payload?: Record<string, unknown>,
    id?: string
  ) => {
    const url =
      method === "DELETE" && id
        ? `/api/master/${entity}?id=${encodeURIComponent(id)}`
        : `/api/master/${entity}`;
    fetch(url, {
      method,
      headers: method === "DELETE" ? undefined : { "Content-Type": "application/json" },
      body: method === "DELETE" ? undefined : JSON.stringify(payload),
    }).catch(() => {});
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = Math.random().toString(36).slice(2, 9);

    if (entity === "customers") {
      const rec = {
        id,
        name: name.trim(),
        mobile: codeOrMobile || "—",
        email: extra || "—",
        city: rateOrPct || "Toronto",
        balance: 0,
      };
      setCustomers((prev) => [rec, ...prev]);
      persistMaster("POST", {
        name: rec.name,
        mobile: rec.mobile,
        email: rec.email,
        city: rec.city,
        balance: rec.balance,
      });
    } else if (entity === "items") {
      const rec = {
        id,
        code: codeOrMobile || "ITEM",
        name: name.trim(),
        category: extra || "Courier",
        company: "DHL Express",
        rate: Number(rateOrPct) || 0,
        gstPct: 13,
        stock: 100,
      };
      setItems((prev) => [rec, ...prev]);
      persistMaster("POST", {
        code: rec.code,
        name: rec.name,
        category: rec.category,
        company: rec.company,
        rate: rec.rate,
        gstPct: rec.gstPct,
        stock: rec.stock,
      });
    } else {
      const setter =
        entity === "company"
          ? setCompanies
          : entity === "expenses-head"
          ? setExpenseHeads
          : entity === "item-category"
          ? setCategories
          : entity === "supplier"
          ? setSuppliers
          : setTaxTypes;

      const rec = {
        id,
        code: codeOrMobile || undefined,
        name: name.trim(),
        details: extra || undefined,
        rateOrPct: rateOrPct || undefined,
        status: "Active" as const,
      };
      setter((prev) => [rec, ...prev]);
      persistMaster("POST", {
        code: rec.code ?? null,
        name: rec.name,
        details: rec.details ?? null,
        ...(entity === "tax-type" ? { rateOrPct: rec.rateOrPct ?? null } : {}),
        status: rec.status,
      });
    }

    setName("");
    setCodeOrMobile("");
    setExtra("");
    setRateOrPct("");
    setAddOpen(false);
  };

  const q = search.toLowerCase();

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E2038]">{title}</h1>
          <p className="text-xs text-[#646A82]">
            Manage {title.toLowerCase()} records used across POS &amp; Reports
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646A82]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter records..."
              className="w-full rounded-full border border-[#E4E7F0] bg-white py-2 pl-9 pr-4 text-xs outline-none focus:border-[#312E7D]"
            />
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFD21F] px-5 py-2 font-display text-xs font-bold text-[#1E2038] shadow-xs transition hover:bg-[#f0c20d]"
          >
            <Plus className="h-4 w-4" />
            Add {title.replace(" Master", "")}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-[24px] border border-[#E4E7F0] bg-white p-5 shadow-xs">
        {entity === "customers" ? (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E7F0] text-xs font-bold text-[#646A82] uppercase">
                <th className="pb-3 pr-4">Customer Name</th>
                <th className="pb-3 pr-4">Mobile</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">City</th>
                <th className="pb-3 pr-4 text-right">Shipments</th>
                <th className="pb-3 pr-4 text-right">Balance</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7F0]/60">
              {customers
                .filter((c) => c.name.toLowerCase().includes(q) || c.mobile.includes(q))
                .map((c) => {
                  const shipmentCount = sales
                    .filter((s) => s.customerName.toLowerCase() === c.name.toLowerCase())
                    .reduce((sum, s) => sum + s.totalQuantity, 0);
                  return (
                    <tr key={c.id} className="hover:bg-[#F4F6FA]/60">
                      <td className="py-3 pr-4 font-semibold text-[#1E2038]">{c.name}</td>
                      <td className="py-3 pr-4 text-[#646A82]">{c.mobile}</td>
                      <td className="py-3 pr-4 text-[#646A82]">{c.email}</td>
                      <td className="py-3 pr-4 text-[#646A82]">{c.city}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-[#2287C8]">
                        {shipmentCount}
                      </td>
                      <td className="py-3 pr-4 text-right font-bold text-[#312E7D]">
                        ${c.balance.toFixed(2)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditCustomerModal({
                                id: c.id,
                                name: c.name,
                                mobile: c.mobile,
                                email: c.email,
                                city: c.city,
                                balance: String(c.balance),
                              })
                            }
                            className="rounded-lg p-1.5 text-[#312E7D] hover:bg-[#312E7D]/10"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete(() => () => {
                                setCustomers((p) => p.filter((x) => x.id !== c.id));
                                persistMaster("DELETE", undefined, c.id);
                              })
                            }
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              {customers.filter((c) => c.name.toLowerCase().includes(q) || c.mobile.includes(q))
                .length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[#646A82]">
                    No customers found.
                  </td>
                </tr>
              )}
              {items.filter((i) => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q))
                .length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-[#646A82]">
                    No items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : entity === "items" ? (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E7F0] text-xs font-bold text-[#646A82] uppercase">
                <th className="pb-3 pr-4">Code</th>
                <th className="pb-3 pr-4">Item Name</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Company</th>
                <th className="pb-3 pr-4 text-right">Rate</th>
                <th className="pb-3 pr-4 text-right">Stock</th>
                <th className="pb-3 pl-4 pr-4">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7F0]/60">
              {items
                .filter((i) => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q))
                .map((it) => (
                  <tr key={it.id} className="hover:bg-[#F4F6FA]/60">
                    <td className="py-3 pr-4 font-mono text-xs text-[#312E7D]">{it.code}</td>
                    <td className="py-3 pr-4 font-semibold text-[#1E2038]">{it.name}</td>
                    <td className="py-3 pr-4 text-[#646A82]">{it.category}</td>
                    <td className="py-3 pr-4 text-[#646A82]">{it.company}</td>
                    <td className="py-3 pr-4 text-right font-bold">${it.rate.toFixed(2)}</td>
                    <td className="py-3 pr-4 text-right text-[#646A82]">{it.stock}</td>
                    <td className="py-3 pl-4 pr-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={it.status !== "Inactive"}
                        onClick={() => {
                          const nextStatus =
                            it.status === "Inactive" ? "Active" : "Inactive";
                          setItems((prev) =>
                            prev.map((x) =>
                              x.id === it.id ? { ...x, status: nextStatus } : x
                            )
                          );
                          persistMaster("PATCH", { id: it.id, status: nextStatus });
                        }}
                        title="Click to toggle Active / Inactive"
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E4E7F0] bg-white px-2 py-0.5 text-[11px] font-semibold shadow-2xs transition hover:border-[#312E7D]/40"
                      >
                        <span
                          className={`relative inline-flex h-3.5 w-6 shrink-0 items-center rounded-full transition-colors ${
                            it.status !== "Inactive" ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        >
                          <span
                            className={`inline-block h-2.5 w-2.5 transform rounded-full bg-white shadow transition-transform ${
                              it.status !== "Inactive" ? "translate-x-3" : "translate-x-0.5"
                            }`}
                          />
                        </span>
                        <span
                          className={
                            it.status !== "Inactive" ? "text-emerald-700" : "text-red-600"
                          }
                        >
                          {it.status === "Inactive" ? "Inactive" : "Active"}
                        </span>
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setEditItemModal({
                              id: it.id,
                              code: it.code,
                              name: it.name,
                              category: it.category,
                              company: it.company,
                              rate: String(it.rate),
                              gstPct: String(it.gstPct),
                              stock: String(it.stock),
                            })
                          }
                          className="rounded-lg p-1.5 text-[#312E7D] hover:bg-[#312E7D]/10"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete(() => () => {
                              setItems((p) => p.filter((x) => x.id !== it.id));
                              persistMaster("DELETE", undefined, it.id);
                            })
                          }
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {customers.filter((c) => c.name.toLowerCase().includes(q) || c.mobile.includes(q))
                .length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[#646A82]">
                    No customers found.
                  </td>
                </tr>
              )}
              {items.filter((i) => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q))
                .length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-[#646A82]">
                    No items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          (() => {
            const list =
              entity === "company"
                ? companies
                : entity === "expenses-head"
                ? expenseHeads
                : entity === "item-category"
                ? categories
                : entity === "supplier"
                ? suppliers
                : taxTypes;
            const setter =
              entity === "company"
                ? setCompanies
                : entity === "expenses-head"
                ? setExpenseHeads
                : entity === "item-category"
                ? setCategories
                : entity === "supplier"
                ? setSuppliers
                : setTaxTypes;

            return (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E4E7F0] text-xs font-bold text-[#646A82] uppercase">
                    <th className="pb-3 pr-4">Code</th>
                    <th className="pb-3 pr-4">Name</th>
                    {entity === "tax-type" && <th className="pb-3 pr-4">Tax / Rate</th>}
                    <th className="pb-3 pr-4">Details</th>
                    {entity === "expenses-head" && (
                      <th className="pb-3 pr-4 text-right">Amount Paid</th>
                    )}
                    {entity !== "tax-type" && entity !== "expenses-head" && (
                      <th className="pb-3 pr-4">Status</th>
                    )}
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7F0]/60">
                  {list
                    .filter((r) => r.name.toLowerCase().includes(q) || (r.code || "").toLowerCase().includes(q))
                    .map((r) => (
                      <tr key={r.id} className="hover:bg-[#F4F6FA]/60">
                        <td className="py-3 pr-4 font-mono text-xs text-[#312E7D]">
                          {r.code || "—"}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-[#1E2038]">{r.name}</td>
                        {entity === "tax-type" && (
                          <td className="py-3 pr-4 font-bold text-[#312E7D]">
                            {r.rateOrPct || "—"}
                          </td>
                        )}
                        <td className="py-3 pr-4 text-[#646A82]">
                          {r.details || "—"}
                        </td>
                        {entity === "expenses-head" && (
                          <td className="py-3 pr-4 whitespace-nowrap text-right font-bold text-red-600">
                            -$
                            {(
                              (Number(r.rateOrPct) || 0) +
                              transactions
                                .filter(
                                  (t) =>
                                    t.type === "Expenses" &&
                                    t.partyOrHead.toLowerCase() === r.name.toLowerCase()
                                )
                                .reduce((sum, t) => sum + t.amount, 0)
                            ).toFixed(2)}
                          </td>
                        )}
                        {entity !== "tax-type" && entity !== "expenses-head" && (
                          <td className="py-3 pr-4">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={r.status === "Active"}
                              onClick={() => {
                                const nextStatus = r.status === "Active" ? "Inactive" : "Active";
                                setter((prev) =>
                                  prev.map((x) =>
                                    x.id === r.id
                                      ? {
                                          ...x,
                                          status: nextStatus,
                                        }
                                      : x
                                  )
                                );
                                persistMaster("PATCH", { id: r.id, status: nextStatus });
                              }}
                              title="Click to toggle Active / Inactive"
                              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E4E7F0] bg-white px-2.5 py-1 text-xs font-semibold shadow-2xs transition hover:border-[#312E7D]/40"
                            >
                              <span
                                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                                  r.status === "Active" ? "bg-emerald-500" : "bg-red-500"
                                }`}
                              >
                                <span
                                  className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
                                    r.status === "Active" ? "translate-x-3.5" : "translate-x-0.5"
                                  }`}
                                />
                              </span>
                              <span
                                className={
                                  r.status === "Active" ? "text-emerald-700" : "text-red-600"
                                }
                              >
                                {r.status}
                              </span>
                            </button>
                          </td>
                        )}
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setEditModal({
                                  id: r.id,
                                  name: r.name,
                                  code: r.code || "",
                                  details: r.details || "",
                                  rateOrPct: r.rateOrPct || "",
                                })
                              }
                              className="rounded-lg p-1.5 text-[#312E7D] hover:bg-[#312E7D]/10"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete(() => () => {
                                  setter((p) => p.filter((x) => x.id !== r.id));
                                  persistMaster("DELETE", undefined, r.id);
                                })
                              }
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  {customers.filter((c) => c.name.toLowerCase().includes(q) || c.mobile.includes(q))
                .length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[#646A82]">
                    No customers found.
                  </td>
                </tr>
              )}
              {items.filter((i) => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q))
                .length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-[#646A82]">
                    No items found.
                  </td>
                </tr>
              )}
            </tbody>
              </table>
            );
          })()
        )}
      </div>

      {/* Add Record Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Add {title.replace(" Master", "")}
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  {entity === "customers" ? "Customer Name *" : "Name *"}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  {entity === "customers" ? "Mobile" : "Code"}
                </label>
                <input
                  type={entity === "customers" ? "tel" : "text"}
                  minLength={entity === "customers" ? 7 : undefined}
                  maxLength={entity === "customers" ? 15 : undefined}
                  pattern={entity === "customers" ? "[0-9+\\-\\s()]{7,15}" : undefined}
                  title={
                    entity === "customers"
                      ? "Enter a valid 7–15 digit phone number"
                      : undefined
                  }
                  value={codeOrMobile}
                  onChange={(e) => setCodeOrMobile(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  {entity === "customers"
                    ? "Email"
                    : entity === "items"
                    ? "Category (Courier / Packaging)"
                    : "Details"}
                </label>
                <input
                  type={entity === "customers" ? "email" : "text"}
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              {(entity === "customers" || entity === "items" || entity === "tax-type") && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    {entity === "customers"
                      ? "City"
                      : entity === "items"
                      ? "Rate ($)"
                      : "Tax % (e.g. 13%)"}
                  </label>
                  <input
                    type={entity === "items" ? "number" : "text"}
                    step={entity === "items" ? "0.01" : undefined}
                    value={rateOrPct}
                    onChange={(e) => setRateOrPct(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-full border border-[#E4E7F0] px-5 py-2 text-xs font-bold text-[#646A82] hover:bg-[#F4F6FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#FFD21F] px-6 py-2 font-display text-xs font-bold text-[#1E2038] shadow-xs hover:bg-[#f0c20d]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Edit {title.replace(" Master", "")}
              </h3>
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editModal.name.trim()) return;
                const setter =
                  entity === "company"
                    ? setCompanies
                    : entity === "expenses-head"
                    ? setExpenseHeads
                    : entity === "item-category"
                    ? setCategories
                    : entity === "supplier"
                    ? setSuppliers
                    : setTaxTypes;

                setter((prev) =>
                  prev.map((item) =>
                    item.id === editModal.id
                      ? {
                          ...item,
                          name: editModal.name.trim(),
                          code: editModal.code.trim() || undefined,
                          details: editModal.details.trim() || undefined,
                          rateOrPct: editModal.rateOrPct.trim() || undefined,
                        }
                      : item
                  )
                );
                persistMaster("PATCH", {
                  id: editModal.id,
                  name: editModal.name.trim(),
                  code: editModal.code.trim() || null,
                  details: editModal.details.trim() || null,
                  ...(entity === "tax-type"
                    ? { rateOrPct: editModal.rateOrPct.trim() || null }
                    : {}),
                });
                setEditModal(null);
              }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Name *
                </label>
                <input
                  type="text"
                  value={editModal.name}
                  onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Code
                </label>
                <input
                  type="text"
                  value={editModal.code}
                  onChange={(e) => setEditModal({ ...editModal, code: e.target.value })}
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              {(entity === "tax-type" || entity === "expenses-head") && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    {entity === "tax-type" ? "Tax % (e.g. 13%)" : "Amount ($)"}
                  </label>
                  <input
                    type={entity === "expenses-head" ? "number" : "text"}
                    step={entity === "expenses-head" ? "0.01" : undefined}
                    min={entity === "expenses-head" ? 0 : undefined}
                    value={editModal.rateOrPct}
                    onChange={(e) =>
                      setEditModal({ ...editModal, rateOrPct: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Details
                </label>
                <input
                  type="text"
                  value={editModal.details}
                  onChange={(e) => setEditModal({ ...editModal, details: e.target.value })}
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModal(null)}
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
      {/* Edit Customer Modal */}
      {editCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Edit Customer
              </h3>
              <button
                type="button"
                onClick={() => setEditCustomerModal(null)}
                className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editCustomerModal.name.trim()) return;
                setCustomers((prev) =>
                  prev.map((c) =>
                    c.id === editCustomerModal.id
                      ? {
                          ...c,
                          name: editCustomerModal.name.trim(),
                          mobile: editCustomerModal.mobile.trim() || "—",
                          email: editCustomerModal.email.trim() || "—",
                          city: editCustomerModal.city.trim() || "—",
                          balance: Number(editCustomerModal.balance) || 0,
                        }
                      : c
                  )
                );
                persistMaster("PATCH", {
                  id: editCustomerModal.id,
                  name: editCustomerModal.name.trim(),
                  mobile: editCustomerModal.mobile.trim() || "—",
                  email: editCustomerModal.email.trim() || "—",
                  city: editCustomerModal.city.trim() || "—",
                  balance: Number(editCustomerModal.balance) || 0,
                });
                setEditCustomerModal(null);
              }}
              className="space-y-3"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={editCustomerModal.name}
                  onChange={(e) =>
                    setEditCustomerModal({ ...editCustomerModal, name: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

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
                  value={editCustomerModal.mobile}
                  onChange={(e) =>
                    setEditCustomerModal({ ...editCustomerModal, mobile: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Email
                </label>
                <input
                  type="email"
                  value={editCustomerModal.email}
                  onChange={(e) =>
                    setEditCustomerModal({ ...editCustomerModal, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    City
                  </label>
                  <input
                    type="text"
                    value={editCustomerModal.city}
                    onChange={(e) =>
                      setEditCustomerModal({ ...editCustomerModal, city: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Balance ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editCustomerModal.balance}
                    onChange={(e) =>
                      setEditCustomerModal({
                        ...editCustomerModal,
                        balance: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditCustomerModal(null)}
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
      {/* Edit Item Modal */}
      {editItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E4E7F0] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1E2038]">
                Edit Item
              </h3>
              <button
                type="button"
                onClick={() => setEditItemModal(null)}
                className="rounded-full p-1.5 text-[#646A82] hover:bg-[#F4F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editItemModal.name.trim()) return;
                setItems((prev) =>
                  prev.map((it) =>
                    it.id === editItemModal.id
                      ? {
                          ...it,
                          code: editItemModal.code.trim() || "ITEM",
                          name: editItemModal.name.trim(),
                          category: editItemModal.category.trim() || "Courier",
                          company: editItemModal.company.trim() || "DHL",
                          rate: Number(editItemModal.rate) || 0,
                          gstPct: Number(editItemModal.gstPct) || 0,
                          stock: Number(editItemModal.stock) || 0,
                        }
                      : it
                  )
                );
                persistMaster("PATCH", {
                  id: editItemModal.id,
                  code: editItemModal.code.trim() || "ITEM",
                  name: editItemModal.name.trim(),
                  category: editItemModal.category.trim() || "Courier",
                  company: editItemModal.company.trim() || "DHL",
                  rate: Number(editItemModal.rate) || 0,
                  gstPct: Number(editItemModal.gstPct) || 0,
                  stock: Number(editItemModal.stock) || 0,
                });
                setEditItemModal(null);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Code
                  </label>
                  <input
                    type="text"
                    value={editItemModal.code}
                    onChange={(e) =>
                      setEditItemModal({ ...editItemModal, code: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editItemModal.category}
                    onChange={(e) =>
                      setEditItemModal({ ...editItemModal, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Item Name *
                </label>
                <input
                  type="text"
                  value={editItemModal.name}
                  onChange={(e) =>
                    setEditItemModal({ ...editItemModal, name: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                  Company
                </label>
                <input
                  type="text"
                  value={editItemModal.company}
                  onChange={(e) =>
                    setEditItemModal({ ...editItemModal, company: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Rate ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editItemModal.rate}
                    onChange={(e) =>
                      setEditItemModal({ ...editItemModal, rate: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    GST %
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={editItemModal.gstPct}
                    onChange={(e) =>
                      setEditItemModal({ ...editItemModal, gstPct: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#646A82] uppercase">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={editItemModal.stock}
                    onChange={(e) =>
                      setEditItemModal({ ...editItemModal, stock: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E4E7F0] bg-[#F4F6FA]/60 px-3 py-2 text-sm outline-none focus:border-[#312E7D]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditItemModal(null)}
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
        open={Boolean(pendingDelete)}
        title={`Delete ${title.replace(" Master", "")}`}
        description="Are you sure you want to delete this record? This action cannot be undone."
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) pendingDelete();
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
