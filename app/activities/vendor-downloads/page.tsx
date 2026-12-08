"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Download, RefreshCw, Search } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import {
  AppDownloadInsights,
  AppDownloadsAnalyticsData,
} from "../../components/activities/AppDownloadInsights";
import {
  VendorDownloadRow,
  VendorDownloadsTable,
} from "../../components/activities/VendorDownloadsTable";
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
const DEFAULT_FROM = `${TODAY_ISO.slice(0, 4)}-01-01`;

export default function VendorDownloadsPage() {
  const router = useRouter();

  const [appDownloads, setAppDownloads] =
    useState<AppDownloadsAnalyticsData | null>(null);
  const [items, setItems] = useState<VendorDownloadRow[]>([]);
  const [total, setTotal] = useState(0);
  const [fromDate, setFromDate] = useState(DEFAULT_FROM);
  const [toDate, setToDate] = useState(TODAY_ISO);
  const [flavorFilter, setFlavorFilter] = useState<"vendor" | "all">("vendor");
  const [sortOrder, setSortOrder] = useState<SortOrderValue>("desc");
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDownloadsResult = useCallback(async (): Promise<
    | { status: "unauthorized" }
    | { status: "error"; error: string }
    | {
        status: "ok";
        appDownloads: AppDownloadsAnalyticsData | null;
        items: VendorDownloadRow[];
        total: number;
      }
  > => {
    try {
      const res = await apiFetch(API_ENDPOINTS.activity.downloads, {
        params: {
          fromDate,
          toDate,
          appFlavor: flavorFilter,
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
            "Failed to load vendor downloads.",
        };
      }
      const signups = Array.isArray(json.data.vendorSignups)
        ? (json.data.vendorSignups as VendorDownloadRow[])
        : [];
      return {
        status: "ok",
        appDownloads:
          (json.data.appDownloads as AppDownloadsAnalyticsData) ?? null,
        items: signups,
        total:
          Number(
            json.data.pagination?.total ??
              json.data.vendorSignupsCount ??
              signups.length,
          ) || 0,
      };
    } catch {
      return { status: "error", error: "Unable to reach server." };
    }
  }, [fromDate, toDate, flavorFilter, search, sortOrder, page, pageSize]);

  const handleDownloadsOutcome = useCallback(
    (result: Awaited<ReturnType<typeof fetchDownloadsResult>>) => {
      if (result.status === "unauthorized") {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (result.status === "error") {
        setError(result.error);
      } else {
        setError(null);
        setAppDownloads(result.appDownloads);
        setItems(result.items);
        setTotal(result.total);
      }
      setLoading(false);
    },
    [router],
  );

  const loadDownloads = useCallback(async () => {
    const result = await fetchDownloadsResult();
    handleDownloadsOutcome(result);
  }, [fetchDownloadsResult, handleDownloadsOutcome]);

  useEffect(() => {
    let cancelled = false;
    void fetchDownloadsResult().then((result) => {
      if (!cancelled) handleDownloadsOutcome(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchDownloadsResult, handleDownloadsOutcome]);

  const handleExportCsv = async () => {
    setError(null);
    try {
      const res = await apiFetch(API_ENDPOINTS.activity.downloads, {
        params: {
          fromDate,
          toDate,
          appFlavor: flavorFilter,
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
      link.download = `vendor_downloads_${fromDate}_to_${toDate}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      setError("Failed to export CSV.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-black">
            Vendor Downloads
          </h1>
          <p className="text-xs font-medium text-slate-500">
            Live app install telemetry, recent downloaders, and vendor signups in range.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-black shadow-2xs transition hover:bg-sky-50"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDownloads();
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

        <div className="relative">
          <select
            value={flavorFilter}
            onChange={(e) => {
              setLoading(true);
              setFlavorFilter(e.target.value as "vendor" | "all");
            }}
            className="appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-2.5 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
            aria-label="App flavor"
          >
            <option value="vendor">Vendor App</option>
            <option value="all">All App Flavors</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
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

      {/* Top KPIs + Funnel + Recent Downloaders */}
      <AppDownloadInsights
        analytics={appDownloads}
        loading={loading}
        title="Recent App Downloaders"
        showFunnel
      />

      {/* Vendor Signups Table */}
      <VendorDownloadsTable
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
