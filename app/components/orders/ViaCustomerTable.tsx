"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface ViaCustomerOrderRow {
  id: number;
  date: string;
  vendorId: number;
  vendorName: string | null;
  customerId: number;
  customerName: string | null;
  qty: number | string;
  status: string;
  placedBy: string | null;
}

interface ViaCustomerTableProps {
  items: ViaCustomerOrderRow[];
  total: number;
  page: number;
  pageSize: number;
  fromDate: string;
  toDate: string;
  loading?: boolean;
  onPageChange: (page: number) => void;
}

export function ViaCustomerTable({
  items,
  total,
  page,
  pageSize,
  fromDate,
  toDate,
  loading = false,
  onPageChange,
}: ViaCustomerTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, total);

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/60 px-4 py-2.5">
        <h2 className="text-[14px] font-bold text-black">
          Orders By Customer — {total.toLocaleString("en-IN")}
        </h2>
        <p className="text-[11px] font-medium text-slate-500">
          {fromDate} → {toDate}
        </p>
      </div>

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
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-sm font-medium text-slate-500">
            No customer orders found for this date range.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Order Id.</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3 text-right">Quantity</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50 text-[13px]">
              {items.map((row) => {
                const isCompleted =
                  row.status?.toLowerCase() === "completed";
                return (
                  <tr
                    key={row.id}
                    className="transition hover:bg-sky-50/40"
                  >
                    <td className="px-4 py-2.5 font-medium text-slate-600">
                      {row.id}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-sky-700">
                      {row.customerName || `Customer #${row.customerId}`}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-sky-700">
                      {row.vendorName || `Vendor #${row.vendorId}`}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-black">
                      {row.qty}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-[12px] text-slate-600">
                      {row.date}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          isCompleted
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {row.status || "pending"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 px-4 py-3 text-[12px]">
          <p className="font-medium text-slate-600">
            Showing <span className="font-semibold text-black">{startIdx}</span>{" "}
            to <span className="font-semibold text-black">{endIdx}</span> of{" "}
            <span className="font-semibold text-black">
              {total.toLocaleString("en-IN")}
            </span>{" "}
            entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-100 bg-white text-slate-600 transition hover:bg-sky-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages })
              .slice(0, 7)
              .map((_, i) => {
                const pageNum = i + 1;
                const active = pageNum === page;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => onPageChange(pageNum)}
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
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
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
