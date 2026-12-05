"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

export interface LinkAnalyticsItem {
  id: number;
  name: string;
  count: number;
  vendorId: number | null;
  driverId: number | null;
  vendorName: string | null;
}

export interface FeatureTotalItem {
  name: string;
  visits: number;
}

interface LinkAnalyticsTableProps {
  items: LinkAnalyticsItem[];
  featureTotals: FeatureTotalItem[];
  loading?: boolean;
}

type ViewTab = "features" | "logs";
type SortField = "name" | "visits";
type SortDir = "asc" | "desc";

export function LinkAnalyticsTable({
  items,
  featureTotals,
  loading = false,
}: LinkAnalyticsTableProps) {
  const [tab, setTab] = useState<ViewTab>("features");
  const [search, setSearch] = useState("");
  const [featureFilter, setFeatureFilter] = useState("all");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>("visits");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const maxFeatureVisits = useMemo(
    () => Math.max(...featureTotals.map((f) => f.visits), 1),
    [featureTotals],
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "name" ? "asc" : "desc");
    }
    setPage(1);
  };

  const filteredFeatures = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = featureTotals.filter((f) =>
      q ? f.name.toLowerCase().includes(q) : true,
    );
    return [...list].sort((a, b) => {
      if (sortField === "name") {
        return sortDir === "asc"
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      return sortDir === "asc" ? a.visits - b.visits : b.visits - a.visits;
    });
  }, [featureTotals, search, sortField, sortDir]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((row) => {
      if (featureFilter !== "all" && row.name !== featureFilter) return false;
      if (!q) return true;
      const hay = `${row.name} ${row.vendorName ?? ""} ${row.vendorId ?? ""} ${row.driverId ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
    return [...list].sort((a, b) => {
      if (sortField === "name") {
        return sortDir === "asc"
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      return sortDir === "asc" ? a.count - b.count : b.count - a.count;
    });
  }, [items, featureFilter, search, sortField, sortDir]);

  const totalCount =
    tab === "features" ? filteredFeatures.length : filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalCount);

  const pagedFeatures = filteredFeatures.slice(startIdx, endIdx);
  const pagedLogs = filteredLogs.slice(startIdx, endIdx);

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      {/* Top Bar: View Tabs + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 bg-sky-50/60 px-5 py-3.5">
        <div className="inline-flex rounded-xl border border-sky-100 bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setTab("features");
              setPage(1);
            }}
            className={`rounded-lg px-3.5 py-1.5 text-[12px] font-semibold transition ${
              tab === "features"
                ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-xs"
                : "text-slate-600 hover:text-black"
            }`}
          >
            Feature Summary ({featureTotals.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("logs");
              setPage(1);
            }}
            className={`rounded-lg px-3.5 py-1.5 text-[12px] font-semibold transition ${
              tab === "logs"
                ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-xs"
                : "text-slate-600 hover:text-black"
            }`}
          >
            Vendor-wise Visits ({items.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {tab === "logs" && (
            <div className="relative">
              <select
                value={featureFilter}
                onChange={(e) => {
                  setFeatureFilter(e.target.value);
                  setPage(1);
                }}
                className="appearance-none rounded-xl border border-sky-200/80 bg-white py-2 pl-3 pr-8 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
                aria-label="Filter by Link Name"
              >
                <option value="all">All Features</option>
                {featureTotals.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          )}

          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                tab === "features"
                  ? "Search link name..."
                  : "Search link, vendor or ID..."
              }
              className="w-56 rounded-xl border border-sky-200/80 bg-white py-2 pl-9 pr-3 text-[13px] font-medium text-black placeholder:text-slate-400 outline-none focus:border-sky-400 sm:w-64"
            />
          </div>

          {/* Page Size */}
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
            <span>Show</span>
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="appearance-none rounded-xl border border-sky-200/80 bg-white py-1.5 pl-2.5 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
                aria-label="Entries per page"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="space-y-2.5 p-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-10 animate-pulse rounded-xl bg-sky-50/80"
              />
            ))}
          </div>
        ) : totalCount === 0 ? (
          <div className="py-14 text-center text-sm font-medium text-slate-500">
            No link analytics records match your filter.
          </div>
        ) : tab === "features" ? (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-20 px-5 py-3.5">Sr. No.</th>
                <th className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort("name")}
                    className="inline-flex items-center gap-1.5 hover:text-black"
                  >
                    <span>Link Name</span>
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-5 py-3.5">Usage Share</th>
                <th className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("visits")}
                    className="inline-flex items-center gap-1.5 hover:text-black"
                  >
                    <span>No. of Visits</span>
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50 text-[13px]">
              {pagedFeatures.map((row, idx) => {
                const pct = Math.round((row.visits / maxFeatureVisits) * 100);
                return (
                  <tr
                    key={row.name}
                    className="transition hover:bg-sky-50/40"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-500">
                      {startIdx + idx + 1}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-black">
                      {row.name}
                    </td>
                    <td className="w-64 px-5 py-3.5">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-sky-50">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right text-[14px] font-medium text-black">
                      {row.visits.toLocaleString("en-IN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-20 px-5 py-3.5">Sr. No.</th>
                <th className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort("name")}
                    className="inline-flex items-center gap-1.5 hover:text-black"
                  >
                    <span>Link Name</span>
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-5 py-3.5">Vendor ID</th>
                <th className="px-5 py-3.5">Vendor Name</th>
                <th className="px-5 py-3.5">Driver ID</th>
                <th className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("visits")}
                    className="inline-flex items-center gap-1.5 hover:text-black"
                  >
                    <span>No. of Visits</span>
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50 text-[13px]">
              {pagedLogs.map((row, idx) => (
                <tr key={row.id} className="transition hover:bg-sky-50/40">
                  <td className="px-5 py-3.5 font-medium text-slate-500">
                    {startIdx + idx + 1}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-black">
                    {row.name}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-700">
                    {row.vendorId ? `#${row.vendorId}` : "—"}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-800">
                    {row.vendorName || "—"}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-600">
                    {row.driverId ? `#${row.driverId}` : "—"}
                  </td>
                  <td className="px-5 py-3.5 text-right text-[14px] font-medium text-black">
                    {row.count.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      {totalCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 px-5 py-3.5 text-[12px]">
          <p className="font-medium text-slate-600">
            Showing <span className="font-semibold text-black">{startIdx + 1}</span>{" "}
            to <span className="font-semibold text-black">{endIdx}</span> of{" "}
            <span className="font-semibold text-black">{totalCount}</span> entries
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
