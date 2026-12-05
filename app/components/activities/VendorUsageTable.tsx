"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface VendorUsageRow {
  vendorId: number;
  vendorName: string | null;
  contact: string | null;
  email: string | null;
  soldQty: number;
  entriesCount: number;
  customerCount: number;
  driverCount: number;
  subscriptionType: string | null;
  effectiveStatus: string | null;
  endDate: string | null;
}

interface VendorUsageTableProps {
  items: VendorUsageRow[];
  total: number;
  page: number;
  pageSize: number;
  fromDate: string;
  toDate: string;
  loading?: boolean;
  onPageChange: (page: number) => void;
}

export function VendorUsageTable({
  items,
  total,
  page,
  pageSize,
  fromDate,
  toDate,
  loading = false,
  onPageChange,
}: VendorUsageTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, total);

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/60 px-4 py-2.5">
        <h2 className="text-[14px] font-bold text-black">
          App Used By Vendors — {total.toLocaleString("en-IN")}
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
            No active vendor usage found for this date range.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3.5 py-3">Vendor ID</th>
                <th className="px-3.5 py-3">Vendor Name</th>
                <th className="px-3.5 py-3 text-center">No. of Driver</th>
                <th className="px-3.5 py-3">Contact No.</th>
                <th className="px-3.5 py-3 text-center">No. of Cust</th>
                <th className="px-3.5 py-3">Email</th>
                <th className="px-3.5 py-3 text-right">Total Bottle</th>
                <th className="px-3.5 py-3">End Date</th>
                <th className="px-3.5 py-3">Subscription Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50 text-[13px]">
              {items.map((row) => {
                const status = row.effectiveStatus || row.subscriptionType || "Free";
                const isExpired = status === "Expired";
                const isFree = status === "Free";

                return (
                  <tr
                    key={row.vendorId}
                    className="transition hover:bg-sky-50/40"
                  >
                    <td className="px-3.5 py-2.5 font-medium text-sky-700">
                      {row.vendorId}
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-sky-700">
                      {row.vendorName || "—"}
                    </td>
                    <td className="px-3.5 py-2.5 text-center font-medium text-sky-700">
                      {row.driverCount}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[12px] text-slate-600">
                      {row.contact || "—"}
                    </td>
                    <td className="px-3.5 py-2.5 text-center font-medium text-slate-800">
                      {row.customerCount}
                    </td>
                    <td className="max-w-[180px] truncate px-3.5 py-2.5 text-[12px] text-slate-600">
                      {row.email || "—"}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-semibold text-black">
                      {row.soldQty.toLocaleString("en-IN")}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[12px] text-slate-600">
                      {row.endDate || "—"}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isExpired
                            ? "bg-rose-50 text-rose-700"
                            : isFree
                              ? "bg-slate-100 text-slate-700"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {status}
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
