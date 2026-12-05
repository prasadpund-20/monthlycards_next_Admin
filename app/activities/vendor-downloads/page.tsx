"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronDown, Download, RefreshCw, Search } from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import {
  VendorDownloadRow,
  VendorDownloadsTable,
} from "../../components/activities/VendorDownloadsTable";

const TODAY_ISO = new Date().toISOString().slice(0, 10);
const DEFAULT_FROM = `${TODAY_ISO.slice(0, 4)}-01-01`;

const FALLBACK_DOWNLOADS: VendorDownloadRow[] = [
  {
    vendorId: 4666,
    name: "Arth Water Supply",
    driverCount: 0,
    contact: "+919717305018",
    joinDate: "2026-01-20",
    customerCount: 0,
    email: "01ashishsingh@gmail.com",
    totalBottle: 0,
  },
  {
    vendorId: 4743,
    name: "Md Babar",
    driverCount: 1,
    contact: "+917260987687",
    joinDate: "2026-03-14",
    customerCount: 2,
    email: "1007babar@gmail.com",
    totalBottle: 3,
  },
  {
    vendorId: 5026,
    name: "Md Sarafraj",
    driverCount: 0,
    contact: "+916206268152",
    joinDate: "2026-11-25",
    customerCount: 1,
    email: "915599mdsarfaraj@gmail.com",
    totalBottle: 600,
  },
  {
    vendorId: 4846,
    name: "Mahadev Mineral Water",
    driverCount: 3,
    contact: "+919106403717",
    joinDate: "2026-05-30",
    customerCount: 7,
    email: "aalpeshparmar19693@gmail.com",
    totalBottle: 70,
  },
];

export default function VendorDownloadsPage() {
  const [items, setItems] = useState<VendorDownloadRow[]>(FALLBACK_DOWNLOADS);
  const [total, setTotal] = useState(FALLBACK_DOWNLOADS.length);
  const [fromDate, setFromDate] = useState(DEFAULT_FROM);
  const [toDate, setToDate] = useState(TODAY_ISO);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const loadDownloads = useCallback(async () => {
    setLoading(true);
    try {
      const url = buildApiUrl(API_ENDPOINTS.activity.downloads, {
        fromDate,
        toDate,
        search,
        page,
        limit: pageSize,
      });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json.data) {
        setItems(json.data.vendorSignups ?? []);
        setTotal(
          json.data.pagination?.total ??
            json.data.vendorSignupsCount ??
            0,
        );
      }
    } catch {
      // Keep preview data when offline/unauthenticated.
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, search, page, pageSize]);

  useEffect(() => {
    void loadDownloads();
  }, [loadDownloads]);

  const handleExportCsv = async () => {
    const url = buildApiUrl(API_ENDPOINTS.activity.downloads, {
      fromDate,
      toDate,
      search,
      format: "csv",
    });
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) return;
    const blob = await res.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `vendor_downloads_${fromDate}_to_${toDate}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-3">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-black">
          Vendor Downloads
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-black shadow-2xs transition hover:bg-sky-50"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => void loadDownloads()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-sky-400/30 transition hover:brightness-105 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Single-Row Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-100 bg-white p-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.14)]">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">From</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-sky-200/80 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
            aria-label="From date"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">To</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-sky-200/80 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
            aria-label="To date"
          />
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search vendor ID, name, phone or email..."
            className="w-full rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-3 text-[12px] font-medium text-black placeholder:text-slate-400 outline-none focus:border-sky-400"
          />
        </div>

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
      </div>

      <VendorDownloadsTable
        items={items}
        total={total}
        page={page}
        pageSize={pageSize}
        fromDate={fromDate}
        toDate={toDate}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}
