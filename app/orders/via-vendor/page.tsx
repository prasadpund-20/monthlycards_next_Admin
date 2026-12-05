"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ChevronDown,
  Download,
  Droplets,
  Layers,
  PackageCheck,
  RefreshCw,
  Scale,
  Search,
} from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import {
  ViaVendorCardRow,
  ViaVendorTable,
} from "../../components/orders/ViaVendorTable";

const TODAY_ISO = new Date().toISOString().slice(0, 10);

const FALLBACK_CARDS: ViaVendorCardRow[] = [
  {
    cardId: 1979637,
    date: TODAY_ISO,
    time: "11:42:00",
    vendorId: 5109,
    vendorName: "Jai Ganesh Aqua",
    vendorContact: "+919922400041",
    customerId: 9021,
    customerName: "Dhanraj Complex",
    customerContact: "+918766522655",
    location: "India - Maharashtra - Pune",
    productName: "20L Jar",
    purchaseCan: 2,
    emptyCan: 2,
    balanceCan: 2,
    rate: 30,
  },
  {
    cardId: 1979636,
    date: TODAY_ISO,
    time: "11:20:00",
    vendorId: 5109,
    vendorName: "Jai Ganesh Aqua",
    vendorContact: "+919922400041",
    customerId: 9018,
    customerName: "Sadashiv Advertising",
    customerContact: "+919822438273",
    location: "India - Maharashtra - Pune",
    productName: "20L Jar",
    purchaseCan: 4,
    emptyCan: 4,
    balanceCan: 6,
    rate: 30,
  },
  {
    cardId: 1979634,
    date: TODAY_ISO,
    time: "10:55:00",
    vendorId: 5040,
    vendorName: "A1 Water Traders",
    vendorContact: "+918087581820",
    customerId: 8821,
    customerName: "Kotak Bank Alibag",
    customerContact: "+919404421627",
    location: "India - Maharashtra - Alibag",
    productName: "20L Dispenser",
    purchaseCan: 1,
    emptyCan: 1,
    balanceCan: 2,
    rate: 40,
  },
  {
    cardId: 1979632,
    date: TODAY_ISO,
    time: "10:15:00",
    vendorId: 5036,
    vendorName: "Xpress Enterprises",
    vendorContact: "+919768726540",
    customerId: 8704,
    customerName: "Jeans Stop",
    customerContact: "+919320978707",
    location: "India - Maharashtra - Mumbai",
    productName: "20L Jar",
    purchaseCan: 3,
    emptyCan: 3,
    balanceCan: 5,
    rate: 35,
  },
];

export default function OrdersViaVendorPage() {
  const [items, setItems] = useState<ViaVendorCardRow[]>(FALLBACK_CARDS);
  const [total, setTotal] = useState(FALLBACK_CARDS.length);
  const [summary, setSummary] = useState({
    cardsInRange: 4,
    soldCans: 10,
    emptyCans: 10,
    balanceSum: 15,
  });
  const [fromDate, setFromDate] = useState(TODAY_ISO);
  const [toDate, setToDate] = useState(TODAY_ISO);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const url = buildApiUrl(API_ENDPOINTS.activity.viaVendor, {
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
        const nextItems = json.data.items ?? [];
        setItems(nextItems);
        setTotal(json.data.pagination?.total ?? 0);
        if (json.data.summary) {
          setSummary(json.data.summary);
        }
      }
    } catch {
      // Keep preview data when offline/unauthenticated.
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, search, page, pageSize]);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  const handleExportCsv = async () => {
    const url = buildApiUrl(API_ENDPOINTS.activity.viaVendor, {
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
    link.download = `via_vendor_${fromDate}_to_${toDate}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-3">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-black">
          Orders · Via Vendor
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
            onClick={() => void loadFeed()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-sky-400/30 transition hover:brightness-105 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4-Card Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="flex items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.16)]">
          <span className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
            <Layers className="h-4 w-4 text-sky-600" />
            Cards in Range
          </span>
          <span className="text-[18px] font-medium tracking-tight text-black">
            {summary.cardsInRange.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.16)]">
          <span className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
            <Droplets className="h-4 w-4 text-emerald-600" />
            Sold Cans
          </span>
          <span className="text-[18px] font-medium tracking-tight text-black">
            {summary.soldCans.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.16)]">
          <span className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
            <PackageCheck className="h-4 w-4 text-indigo-600" />
            Empty Cans
          </span>
          <span className="text-[18px] font-medium tracking-tight text-black">
            {summary.emptyCans.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.16)]">
          <span className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
            <Scale className="h-4 w-4 text-amber-500" />
            Balance Sum
          </span>
          <span className="text-[18px] font-medium tracking-tight text-black">
            {summary.balanceSum.toLocaleString("en-IN")}
          </span>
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
            placeholder="Card, vendor, customer, phone..."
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

      <ViaVendorTable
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
