"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Crown, Mail, Phone } from "lucide-react";

export interface SubscribableVendorRow {
  vendorId: number;
  name: string;
  contact: string | null;
  email: string | null;
  joinDate: string | null;
  endDate: string | null;
  daysRemaining?: number;
  subscriptionType: string;
  effectiveStatus: string;
  canSubscribe: boolean;
}

interface SubscribeVendorTableProps {
  vendors: SubscribableVendorRow[];
  total: number;
  page: number;
  pageSize: number;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onOpenSubscribe: (vendor: SubscribableVendorRow) => void;
}

export function SubscribeVendorTable({
  vendors,
  total,
  page,
  pageSize,
  loading = false,
  onPageChange,
  onOpenSubscribe,
}: SubscribeVendorTableProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, total);

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/60 px-4 py-2.5">
        <h2 className="text-[14px] font-bold text-black">
          Vendors — {total.toLocaleString("en-IN")}
        </h2>
        <p className="text-[11px] font-medium text-slate-500">
          Showing {vendors.length} on this page
        </p>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <div className="space-y-2.5 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-11 animate-pulse rounded-xl bg-sky-50/80"
              />
            ))}
          </div>
        ) : vendors.length === 0 ? (
          <div className="py-12 text-center text-sm font-medium text-slate-500">
            No vendors found.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Contact &amp; Email</th>
                <th className="px-4 py-3">Join Date</th>
                <th className="px-4 py-3">End Date</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3 text-right">Subscribe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50 text-[13px]">
              {vendors.map((v) => {
                const isExpired = v.effectiveStatus === "Expired";
                const isFree = v.effectiveStatus === "Free";

                return (
                  <tr
                    key={v.vendorId}
                    className="transition hover:bg-sky-50/40"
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
                          <span className="max-w-[190px] truncate">
                            {v.email}
                          </span>
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-[12px] font-medium text-slate-600">
                      {v.joinDate || "—"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-[12px] font-medium text-slate-600">
                      {v.endDate || "—"}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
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
                        {!isExpired &&
                          typeof v.daysRemaining === "number" &&
                          v.daysRemaining > 0 && (
                            <span className="text-[11px] font-medium text-slate-500">
                              {v.daysRemaining}d left
                            </span>
                          )}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenSubscribe(v)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-semibold transition ${
                          isFree
                            ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-xs shadow-sky-400/30 hover:brightness-105"
                            : isExpired
                              ? "bg-amber-500 text-white shadow-xs hover:bg-amber-600"
                              : "border border-sky-200 bg-white text-sky-700 hover:bg-sky-50"
                        }`}
                      >
                        <Crown className="h-3.5 w-3.5" />
                        <span>
                          {isFree
                            ? "Subscribe"
                            : isExpired
                              ? "Renew"
                              : "Extend / Change"}
                        </span>
                      </button>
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
