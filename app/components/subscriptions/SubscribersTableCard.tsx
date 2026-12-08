"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  MoreHorizontal,
  Search,
  Store,
} from "lucide-react";
import {
  BillingCycleKey,
  formatDisplayDate,
  SubscriptionFilter,
  VendorSubRow,
} from "./types";
import { SortOrderSelect, SortOrderValue } from "../SortOrderSelect";

interface SubscribersTableCardProps {
  vendors: VendorSubRow[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  exporting: boolean;
  availablePlans: string[];
  activeFilter: SubscriptionFilter;
  billingCycle: BillingCycleKey | "all";
  sortOrder: SortOrderValue;
  search: string;
  onFilterChange: (filter: SubscriptionFilter) => void;
  onBillingCycleChange: (cycle: BillingCycleKey | "all") => void;
  onSortOrderChange: (sortOrder: SortOrderValue) => void;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onExportCsv: () => void;
  onViewDetails: (vendor: VendorSubRow) => void;
  onGrantPlan: (vendor: VendorSubRow) => void;
}

export function SubscribersTableCard({
  vendors,
  total,
  page,
  pageSize,
  loading,
  exporting,
  availablePlans,
  activeFilter,
  billingCycle,
  sortOrder,
  search,
  onFilterChange,
  onBillingCycleChange,
  onSortOrderChange,
  onSearchChange,
  onPageChange,
  onPageSizeChange,
  onExportCsv,
  onViewDetails,
  onGrantPlan,
}: SubscribersTableCardProps) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    if (openMenuId !== null) {
      window.addEventListener("click", closeMenu);
      return () => window.removeEventListener("click", closeMenu);
    }
  }, [openMenuId]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, total);

  const isTabActive = (tab: SubscriptionFilter) => {
    if (tab.kind !== activeFilter.kind) return false;
    if (tab.kind === "all") return true;
    if (tab.kind === "status" && activeFilter.kind === "status") {
      return tab.status === activeFilter.status;
    }
    if (tab.kind === "plan" && activeFilter.kind === "plan") {
      return tab.planName.toLowerCase() === activeFilter.planName.toLowerCase();
    }
    return false;
  };

  const filterTabs: { id: string; label: string; filter: SubscriptionFilter }[] = [
    { id: "all", label: "All", filter: { kind: "all" } },
    {
      id: "free",
      label: "Free",
      filter: { kind: "status", status: "free" },
    },
    {
      id: "paid_active",
      label: "Paid (Active)",
      filter: { kind: "status", status: "paid_active" },
    },
    {
      id: "expired",
      label: "Expired",
      filter: { kind: "status", status: "expired" },
    },
    ...availablePlans.map((planName) => ({
      id: `plan:${planName}`,
      label: planName,
      filter: { kind: "plan", planName } as SubscriptionFilter,
    })),
  ];

  // Build windowed page numbers around current page
  const visiblePageNumbers: number[] = [];
  const maxButtons = 5;
  let startPage = Math.max(1, page - Math.floor(maxButtons / 2));
  const endPage = Math.min(totalPages, startPage + maxButtons - 1);
  if (endPage - startPage + 1 < maxButtons) {
    startPage = Math.max(1, endPage - maxButtons + 1);
  }
  for (let p = startPage; p <= endPage; p++) {
    visiblePageNumbers.push(p);
  }

  return (
    <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
      {/* Toolbar: Filter pills on left + Search & Export on right */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((tab) => {
            const active = isTabActive(tab.filter);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onFilterChange(tab.filter)}
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-[12.5px] font-semibold transition ${
                  active
                    ? "bg-sky-600 text-white shadow-xs"
                    : "border border-sky-100 bg-sky-50/50 text-slate-700 hover:bg-sky-100/70"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative">
            <select
              value={billingCycle}
              onChange={(e) =>
                onBillingCycleChange(e.target.value as BillingCycleKey | "all")
              }
              className="cursor-pointer appearance-none rounded-xl border border-sky-200 bg-white py-2 pl-3 pr-8 text-[12.5px] font-semibold text-slate-800 outline-none focus:border-sky-500"
              aria-label="Filter by billing cycle"
            >
              <option value="all">All Cycles</option>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual / Yearly</option>
              <option value="custom">Custom</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          <SortOrderSelect value={sortOrder} onChange={onSortOrderChange} />

          <div className="relative flex-1 sm:w-60 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search vendor, phone, city..."
              className="w-full rounded-xl border border-sky-200 bg-white py-2 pl-9 pr-3 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
            />
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={exporting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-slate-700 shadow-2xs transition hover:bg-sky-50 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            <span>{exporting ? "Exporting..." : "Export"}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 pl-3 pr-4">Vendor</th>
              <th className="py-3 pr-4">City</th>
              <th className="py-3 pr-4">Plan</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4 text-right">Customers</th>
              <th className="py-3 pr-4">Join Date</th>
              <th className="py-3 pr-4">Expiry Date</th>
              <th className="py-3 pr-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-sky-50">
            {loading && vendors.length === 0 ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={8} className="py-3">
                    <div className="h-10 animate-pulse rounded-xl bg-sky-50/80" />
                  </td>
                </tr>
              ))
            ) : vendors.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-500">
                  No matching subscribers found.
                </td>
              </tr>
            ) : (
              vendors.map((v) => {
                const eff = (v.effectiveStatus || "Free").toLowerCase();
                const isExpired = eff === "expired";
                const isFree = eff === "free";
                const statusLabel = isExpired
                  ? "Expired"
                  : isFree
                    ? "Free"
                    : "Active";
                const statusBadgeClass = isExpired
                  ? "bg-amber-50 text-amber-700"
                  : isFree
                    ? "bg-sky-50 text-sky-700"
                    : "bg-emerald-50 text-emerald-700";
                const statusDotClass = isExpired
                  ? "bg-amber-500"
                  : isFree
                    ? "bg-sky-500"
                    : "bg-emerald-500";
                const planPillClass = isFree
                  ? "bg-slate-100 text-slate-700"
                  : isExpired
                    ? "bg-amber-50 text-amber-700"
                    : "bg-sky-50 text-sky-700";

                const menuOpen = openMenuId === v.vendorId;

                return (
                  <tr
                    key={v.vendorId}
                    className="transition hover:bg-sky-50/40"
                  >
                    <td className="py-3 pl-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                          <Store className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-semibold text-slate-900">
                              {v.name || `Vendor #${v.vendorId}`}
                            </span>
                            {v.status === "suspend" && (
                              <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                                Suspended
                              </span>
                            )}
                          </div>
                          <div className="text-[11.5px] text-slate-500">
                            #{v.vendorId}
                            {v.contact ? ` • ${v.contact}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 pr-4 font-medium text-slate-600">
                      {v.cityName || "—"}
                    </td>

                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex rounded-lg px-2.5 py-1 text-[11.5px] font-semibold ${planPillClass}`}
                        >
                          {v.planName || v.subscriptionType || "Free"}
                        </span>
                        {!isFree && v.billingCycleLabel && (
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${
                              v.billingCycle === "annual"
                                ? "bg-indigo-50 text-indigo-700"
                                : v.billingCycle === "custom"
                                  ? "bg-purple-50 text-purple-700"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {v.billingCycle === "custom" && v.durationDays
                              ? `Custom (${v.durationDays}d)`
                              : v.billingCycleLabel}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${statusBadgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`}
                        />
                        {statusLabel}
                      </span>
                    </td>

                    <td className="py-3 pr-4 text-right font-semibold text-slate-900 tabular-nums">
                      {Number(v.customerCount || 0).toLocaleString("en-IN")}
                    </td>

                    <td className="whitespace-nowrap py-3 pr-4 text-[12.5px] font-medium text-slate-600">
                      {formatDisplayDate(v.joinDate)}
                    </td>

                    <td className="whitespace-nowrap py-3 pr-4 text-[12.5px] font-medium text-slate-600">
                      {formatDisplayDate(v.endDate)}
                    </td>

                    <td className="relative py-3 pr-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(menuOpen ? null : v.vendorId);
                        }}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-sky-100 hover:text-slate-900"
                        aria-label={`Actions for ${v.name || v.vendorId}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>

                      {menuOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-3 top-11 z-30 w-44 overflow-hidden rounded-xl border border-sky-100 bg-white py-1 text-left shadow-xl"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onViewDetails(v);
                            }}
                            className="block w-full cursor-pointer px-3.5 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:bg-sky-50"
                          >
                            View History &amp; Usage
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onGrantPlan(v);
                            }}
                            className="block w-full cursor-pointer px-3.5 py-2 text-[12.5px] font-semibold text-sky-700 transition hover:bg-sky-50"
                          >
                            {isFree || isExpired
                              ? "Activate Paid Plan"
                              : "Renew / Change Plan"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {total > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 pt-3.5 text-[12px]">
          <div className="flex flex-wrap items-center gap-3 text-slate-500">
            <span>
              Showing{" "}
              <span className="font-semibold text-slate-900">{startIdx}</span>{" "}
              to <span className="font-semibold text-slate-900">{endIdx}</span>{" "}
              of{" "}
              <span className="font-semibold text-slate-900">
                {total.toLocaleString("en-IN")}
              </span>{" "}
              accounts
            </span>

            <div className="flex items-center gap-1.5">
              <span>Rows</span>
              <div className="relative">
                <select
                  value={pageSize}
                  onChange={(e) => onPageSizeChange(Number(e.target.value))}
                  className="appearance-none rounded-lg border border-sky-200 bg-white py-1 pl-2.5 pr-6 text-[12px] font-semibold text-slate-900 outline-none focus:border-sky-400"
                  aria-label="Rows per page"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(page - 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-sky-100 bg-white text-slate-600 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {visiblePageNumbers.map((pageNum) => {
              const active = pageNum === page;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => onPageChange(pageNum)}
                  className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 text-[12px] font-semibold transition ${
                    active
                      ? "bg-sky-600 text-white shadow-xs"
                      : "border border-sky-100 bg-white text-slate-700 hover:bg-sky-50"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => onPageChange(page + 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-sky-100 bg-white text-slate-600 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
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
