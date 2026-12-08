"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, RefreshCw } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import {
  AppDownloadInsights,
  AppDownloadsAnalyticsData,
} from "../../components/activities/AppDownloadInsights";
import {
  SortOrderSelect,
  SortOrderValue,
} from "../../components/SortOrderSelect";

function todayInIst(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

const TODAY_ISO = todayInIst();
const DEFAULT_FROM = addDaysIso(TODAY_ISO, -29);

export default function CustomerDownloadsPage() {
  const router = useRouter();

  const [analytics, setAnalytics] = useState<AppDownloadsAnalyticsData | null>(
    null,
  );
  const [fromDate, setFromDate] = useState(DEFAULT_FROM);
  const [toDate, setToDate] = useState(TODAY_ISO);
  const [platform, setPlatform] = useState<"all" | "android" | "ios" | "web">(
    "all",
  );
  const [sortOrder, setSortOrder] = useState<SortOrderValue>("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalyticsResult = useCallback(async (): Promise<
    | { status: "unauthorized" }
    | { status: "error"; error: string }
    | { status: "ok"; data: AppDownloadsAnalyticsData }
  > => {
    try {
      const res = await apiFetch(API_ENDPOINTS.analytics.appDownloads, {
        params: {
          fromDate,
          toDate,
          platform,
          appFlavor: "customer",
          sortOrder,
          limit: 100,
        },
      });
      if (res.status === 401) return { status: "unauthorized" };
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json.data) {
        return {
          status: "error",
          error:
            (json?.error?.message as string) ||
            "Failed to load customer app downloads.",
        };
      }
      return {
        status: "ok",
        data: json.data as AppDownloadsAnalyticsData,
      };
    } catch {
      return { status: "error", error: "Unable to reach server." };
    }
  }, [fromDate, toDate, platform, sortOrder]);

  const handleOutcome = useCallback(
    (result: Awaited<ReturnType<typeof fetchAnalyticsResult>>) => {
      if (result.status === "unauthorized") {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (result.status === "error") {
        setError(result.error);
      } else {
        setError(null);
        setAnalytics(result.data);
      }
      setLoading(false);
    },
    [router],
  );

  const loadAnalytics = useCallback(async () => {
    const result = await fetchAnalyticsResult();
    handleOutcome(result);
  }, [fetchAnalyticsResult, handleOutcome]);

  useEffect(() => {
    let cancelled = false;
    void fetchAnalyticsResult().then((result) => {
      if (!cancelled) handleOutcome(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAnalyticsResult, handleOutcome]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-black">
            Customer Downloads
          </h1>
          <p className="text-xs font-medium text-slate-500">
            Customer app install telemetry, linked customer accounts, and reinstall tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadAnalytics();
          }}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-sky-400/30 transition hover:brightness-105 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-100 bg-white p-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.14)]">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">From</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setLoading(true);
              setFromDate(e.target.value);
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
            }}
            className="rounded-lg border border-sky-200/80 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
            aria-label="To date"
          />
        </div>

        <div className="relative">
          <select
            value={platform}
            onChange={(e) => {
              setLoading(true);
              setPlatform(
                e.target.value as "all" | "android" | "ios" | "web",
              );
            }}
            className="appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-2.5 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
            aria-label="Platform"
          >
            <option value="all">All Platforms</option>
            <option value="android">Android</option>
            <option value="ios">iOS</option>
            <option value="web">Web</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        </div>
        <SortOrderSelect
          value={sortOrder}
          onChange={(nextSort) => {
            setLoading(true);
            setSortOrder(nextSort);
          }}
        />
      </div>

      <AppDownloadInsights
        analytics={analytics}
        loading={loading}
        title="Recent Customer App Downloaders"
      />
    </div>
  );
}
