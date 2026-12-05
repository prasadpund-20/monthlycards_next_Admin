"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Mail, MapPin, Phone } from "lucide-react";

export interface AdminVendorRow {
  vendorId: number;
  name: string;
  email: string | null;
  contact: string | null;
  cityName: string | null;
  countryName: string | null;
  joinDate: string | null;
  endDate: string | null;
  subscriptionType: string;
  effectiveStatus: string;
  status: "active" | "suspend";
  customerCount: number;
  driverCount: number;
  cleanCollectionRevenue: number;
}

interface VendorTableProps {
  vendors: AdminVendorRow[];
  total: number;
  page: number;
  pageSize: number;
  loading?: boolean;
  togglingId?: number | null;
  onPageChange: (page: number) => void;
  onToggleSuspend: (vendor: AdminVendorRow) => void;
}

export function VendorTable({
  vendors,
  total,
  page,
  pageSize,
  loading = false,
  togglingId = null,
  onPageChange,
  onToggleSuspend,
}: VendorTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, total);

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      {/* Header Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/60 px-4 py-2.5">
        <h2 className="text-[14px] font-bold text-black">
          Vendors — {total.toLocaleString("en-IN")}
        </h2>
        <p className="text-[11px] font-medium text-slate-500">
          Revenue excludes single payments &gt; ₹1,00,000
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="space-y-2.5 p-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-xl bg-sky-50/80"
              />
            ))}
          </div>
        ) : vendors.length === 0 ? (
          <div className="py-14 text-center text-sm font-medium text-slate-500">
            No vendors match your current filters.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Vendor</th>
                <th className="px-4 py-3.5">Contact &amp; Email</th>
                <th className="px-4 py-3.5">Plan &amp; Expiry</th>
                <th className="px-4 py-3.5 text-center">Drivers</th>
                <th className="px-4 py-3.5 text-center">Customers</th>
                <th className="px-4 py-3.5 text-right">Revenue</th>
                <th className="px-4 py-3.5">Join Date</th>
                <th className="px-4 py-3.5 text-center">Suspend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50 text-[13px]">
              {vendors.map((v) => {
                const isSuspended = v.status === "suspend";
                const isExpired = v.effectiveStatus === "Expired";
                const isFree = v.effectiveStatus === "Free";

                return (
                  <tr
                    key={v.vendorId}
                    className={`transition hover:bg-sky-50/40 ${
                      isSuspended ? "bg-rose-50/30" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[11px] font-semibold text-sky-700">
                          #{v.vendorId}
                        </span>
                        <span className="font-semibold text-black">
                          {v.name}
                        </span>
                      </div>
                      {(v.cityName || v.countryName) && (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <MapPin className="h-3 w-3 text-sky-500" />
                          <span>
                            {[v.cityName, v.countryName]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      {v.contact && (
                        <a
                          href={`tel:${v.contact}`}
                          className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          {v.contact}
                        </a>
                      )}
                      {v.email && (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                          <Mail className="h-3 w-3" />
                          <span className="max-w-[180px] truncate">
                            {v.email}
                          </span>
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isExpired
                            ? "bg-rose-50 text-rose-700"
                            : isFree
                              ? "bg-slate-100 text-slate-700"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {v.effectiveStatus}
                      </span>
                      {v.endDate && (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Ends {v.endDate}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex min-w-7 justify-center rounded-lg bg-sky-50 px-2 py-0.5 text-[12px] font-semibold text-sky-700">
                        {v.driverCount}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex min-w-7 justify-center rounded-lg bg-indigo-50 px-2 py-0.5 text-[12px] font-semibold text-indigo-700">
                        {v.customerCount}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-right font-semibold text-black">
                      ₹{v.cleanCollectionRevenue.toLocaleString("en-IN")}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-[12px] font-medium text-slate-600">
                      {v.joinDate || "—"}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isSuspended}
                        disabled={togglingId === v.vendorId}
                        onClick={() => onToggleSuspend(v)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50 ${
                          isSuspended ? "bg-rose-500" : "bg-slate-200"
                        }`}
                        aria-label={`Toggle suspend for ${v.name}`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                            isSuspended ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 px-5 py-3.5 text-[12px]">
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
