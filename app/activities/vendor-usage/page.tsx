"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Download, RefreshCw, Search } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import {
  VendorUsageRow,
  VendorUsageTable,
} from "../../components/activities/VendorUsageTable";
import {
  SortOrderSelect,
  SortOrderValue,
} from "../../components/SortOrderSelect";

const TODAY_ISO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

export default function VendorUsagePage() {
  const router = useRouter();

  const [items, setItems] = useState<VendorUsageRow[]>([]);
  const [total, setTotal] = useState(0);
  const [fromDate, setFromDate] = useState(TODAY_ISO);
  const [toDate, setToDate] = useState(TODAY_ISO);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrderValue>("desc");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsageResult = useCallback(async (): Promise<
    | { status: "unauthorized" }
    | { status: "error"; error: string }
    | { status: "ok"; items: VendorUsageRow[]; total: number }
  > => {
    try {
      const res = await apiFetch(API_ENDPOINTS.activity.vendorUsage, {
        params: {
          fromDate,
          toDate,
          search: search.trim() || undefined,
          sortOrder,
          page,
          limit: pageSize,
        },
      });
      if (res.status === 401) return { status: "unauthorized" };
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json.data) {
        return {
          status: "error",
          error:
            (json?.error?.message as string) ||
            "Failed to load vendor usage.",
        };
      }
      const nextItems = Array.isArray(json.data.items)
        ? (json.data.items as VendorUsageRow[])
        : [];
      return {
        status: "ok",
        items: nextItems,
        total: Number(json.data.pagination?.total ?? nextItems.length) || 0,
      };
    } catch {
      return { status: "error", error: "Unable to reach server." };
    }
  }, [fromDate, toDate, search, sortOrder, page, pageSize]);

  const handleUsageOutcome = useCallback(
    (result: Awaited<ReturnType<typeof fetchUsageResult>>) => {
      if (result.status === "unauthorized") {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (result.status === "error") {
        setError(result.error);
      } else {
        setError(null);
        setItems(result.items);
        setTotal(result.total);
      }
      setLoading(false);
    },
    [router],
  );

  const loadUsage = useCallback(async () => {
    const result = await fetchUsageResult();
    handleUsageOutcome(result);
  }, [fetchUsageResult, handleUsageOutcome]);

  useEffect(() => {
    let cancelled = false;
    void fetchUsageResult().then((result) => {
      if (!cancelled) handleUsageOutcome(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchUsageResult, handleUsageOutcome]);

  const handleExportCsv = async () => {
    setError(null);
    try {
      const res = await apiFetch(API_ENDPOINTS.activity.vendorUsage, {
        params: {
          fromDate,
          toDate,
          search: search.trim() || undefined,
          format: "csv",
        },
      });
      if (res.status === 401) {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setError("Failed to export CSV.");
        return;
      }
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `vendor_usage_${fromDate}_to_${toDate}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      setError("Failed to export CSV.");
    }
  };

  return (
    <div className="space-y-3">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-black">
          Vendor Usage
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-black shadow-2xs transition hover:bg-sky-50"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            <span>Download CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadUsage();
            }}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-sky-400/30 transition hover:brightness-105 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Single-Row Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-100 bg-white p-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.14)]">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">From</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setLoading(true);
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
              setLoading(true);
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
              setLoading(true);
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search vendor ID, name, phone or email..."
            className="w-full rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-3 text-[12px] font-medium text-black placeholder:text-slate-400 outline-none focus:border-sky-400"
          />
        </div>

        <SortOrderSelect
          value={sortOrder}
          newestLabel="Highest Usage"
          oldestLabel="Lowest Usage"
          onChange={(nextSort) => {
            setLoading(true);
            setSortOrder(nextSort);
            setPage(1);
          }}
        />

        <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
          <span>Show</span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e) => {
                setLoading(true);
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

      <VendorUsageTable
        items={items}
        total={total}
        page={page}
        pageSize={pageSize}
        fromDate={fromDate}
        toDate={toDate}
        loading={loading}
        onPageChange={(nextPage) => {
          setLoading(true);
          setPage(nextPage);
        }}
      />
    </div>
  );
}
