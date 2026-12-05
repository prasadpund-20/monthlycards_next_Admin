"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ChevronDown,
  Download,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
} from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import {
  ViaCustomerOrderRow,
  ViaCustomerTable,
} from "../../components/orders/ViaCustomerTable";

const TODAY_ISO = new Date().toISOString().slice(0, 10);

const FALLBACK_ORDERS: ViaCustomerOrderRow[] = [
  {
    id: 53528,
    date: TODAY_ISO,
    vendorId: 5012,
    vendorName: "Nazmus Enterprises",
    customerId: 8801,
    customerName: "Pritom Bera (Gouri Fish)",
    qty: 1,
    status: "pending",
    placedBy: "customer",
  },
  {
    id: 53527,
    date: TODAY_ISO,
    vendorId: 5012,
    vendorName: "Nazmus Enterprises",
    customerId: 8802,
    customerName: "Gouri Kaki (Fish)",
    qty: 2,
    status: "pending",
    placedBy: "customer",
  },
  {
    id: 53519,
    date: TODAY_ISO,
    vendorId: 5024,
    vendorName: "Manava Enterprises (Gangajal)",
    customerId: 8810,
    customerName: "Pankaj Sahane",
    qty: 1,
    status: "pending",
    placedBy: "customer",
  },
  {
    id: 53516,
    date: TODAY_ISO,
    vendorId: 5012,
    vendorName: "Nazmus Enterprises",
    customerId: 8815,
    customerName: "Ansar Murgan Para",
    qty: 1,
    status: "completed",
    placedBy: "customer",
  },
];

export default function OrdersViaCustomerPage() {
  const [items, setItems] = useState<ViaCustomerOrderRow[]>(FALLBACK_ORDERS);
  const [total, setTotal] = useState(FALLBACK_ORDERS.length);
  const [summary, setSummary] = useState({
    ordersInRange: 4,
    totalQuantity: 5,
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
      const url = buildApiUrl(API_ENDPOINTS.activity.viaCustomer, {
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
        setItems(json.data.items ?? []);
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
    const url = buildApiUrl(API_ENDPOINTS.activity.viaCustomer, {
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
    link.download = `via_customer_${fromDate}_to_${toDate}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-3">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-black">
          Orders · Via Customer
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

      {/* 2-Card Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-xl">
        <div className="flex items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.16)]">
          <span className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
            <ShoppingBag className="h-4 w-4 text-sky-600" />
            Orders in Range
          </span>
          <span className="text-[18px] font-medium tracking-tight text-black">
            {summary.ordersInRange.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.16)]">
          <span className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
            <Package className="h-4 w-4 text-emerald-600" />
            Total Quantity
          </span>
          <span className="text-[18px] font-medium tracking-tight text-black">
            {summary.totalQuantity.toLocaleString("en-IN")}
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
            placeholder="Order ID, customer, vendor, status..."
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

      <ViaCustomerTable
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
