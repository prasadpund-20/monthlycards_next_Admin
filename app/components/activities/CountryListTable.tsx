"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";

export interface CountryStatRow {
  code: string;
  countryName: string;
  states: number;
  cities: number;
  vendors: number;
  customers: number;
  totalOrders: number;
  revenue: number;
}

interface CountryListTableProps {
  items: CountryStatRow[];
  loading?: boolean;
}

export function CountryListTable({
  items,
  loading = false,
}: CountryListTableProps) {
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        c.countryName.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q),
    );
  }, [items, search]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, total);
  const paged = filtered.slice(startIdx, endIdx);

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      {/* Compact Header + Search + Show */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 bg-sky-50/60 px-4 py-2.5">
        <div>
          <h2 className="text-[14px] font-bold text-black">
            Country List ({total})
          </h2>
          <p className="text-[11px] font-medium text-slate-500">
            Where the platform operates — vendors, customers and orders per
            country.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
            <span>Show</span>
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-2.5 pr-6 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
                aria-label="Entries per page"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search country or code..."
              className="w-52 rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-3 text-[12px] font-medium text-black placeholder:text-slate-400 outline-none focus:border-sky-400"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="space-y-2.5 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-10 animate-pulse rounded-xl bg-sky-50/80"
              />
            ))}
          </div>
        ) : total === 0 ? (
          <div className="py-12 text-center text-sm font-medium text-slate-500">
            No countries match your search.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3 text-right">States</th>
                <th className="px-4 py-3 text-right">Cities</th>
                <th className="px-4 py-3 text-right">Vendors</th>
                <th className="px-4 py-3 text-right">Customers</th>
                <th className="px-4 py-3 text-right">Total Orders</th>
                <th className="px-4 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50 text-[13px]">
              {paged.map((row) => (
                <tr
                  key={row.countryName}
                  className="transition hover:bg-sky-50/40"
                >
                  <td className="px-4 py-2.5 font-semibold text-slate-600">
                    {row.code || "—"}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-sky-700">
                    {row.countryName}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-700">
                    {row.states.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-700">
                    {row.cities.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-sky-700">
                    {row.vendors.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-800">
                    {row.customers.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-800">
                    {row.totalOrders.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-black">
                    ₹{row.revenue.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 px-4 py-3 text-[12px]">
          <p className="font-medium text-slate-600">
            Showing <span className="font-semibold text-black">{startIdx + 1}</span>{" "}
            to <span className="font-semibold text-black">{endIdx}</span> of{" "}
            <span className="font-semibold text-black">{total}</span> entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-100 bg-white text-slate-600 transition hover:bg-sky-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages })
              .slice(0, 7)
              .map((_, i) => {
                const pageNum = i + 1;
                const active = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`h-8 min-w-8 rounded-lg px-2 text-[12px] font-semibold transition ${
                      active
                        ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-xs"
                        : "border border-sky-100 bg-white text-slate-700 hover:bg-sky-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-100 bg-white text-slate-600 transition hover:bg-sky-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
