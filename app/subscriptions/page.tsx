"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, ChevronDown, RefreshCw } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import {
  GrantSubscriptionModal,
  PlanOption,
} from "../components/subscribe-vendor/GrantSubscriptionModal";
import { SubscriptionKpiCards } from "../components/subscriptions/SubscriptionKpiCards";
import { SubscribersByPlanCard } from "../components/subscriptions/SubscribersByPlanCard";
import { SubscriptionTrendCard } from "../components/subscriptions/SubscriptionTrendCard";
import { SubscribersTableCard } from "../components/subscriptions/SubscribersTableCard";
import { VendorSubscriptionDetailModal } from "../components/subscriptions/VendorSubscriptionDetailModal";
import {
  BillingCycleKey,
  CycleRevenueRow,
  PaidVendorPlanRow,
  PlanRevenueRow,
  RevenueAnalyticsData,
  RevenuePeriodKey,
  SubscriptionFilter,
  SubscriptionTrendPoint,
  VendorMix,
  VendorSubRow,
} from "../components/subscriptions/types";

const PERIOD_OPTIONS: { value: RevenuePeriodKey; label: string }[] = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "12m", label: "Last 12 Months" },
  { value: "all", label: "All Time" },
];

const EMPTY_MIX: VendorMix = {
  totalVendors: 0,
  free: 0,
  activePaid: 0,
  expiredPaid: 0,
  paidConversionPct: 0,
};

export default function SubscriptionsPage() {
  const router = useRouter();

  const [period, setPeriod] = useState<RevenuePeriodKey>("30d");
  const [vendorMix, setVendorMix] = useState<VendorMix>(EMPTY_MIX);
  const [planBreakdown, setPlanBreakdown] = useState<PlanRevenueRow[]>([]);
  const [cycleBreakdown, setCycleBreakdown] = useState<CycleRevenueRow[]>([]);
  const [paidVendorPlans, setPaidVendorPlans] = useState<PaidVendorPlanRow[]>(
    [],
  );
  const [availablePlans, setAvailablePlans] = useState<string[]>([]);
  const [trend, setTrend] = useState<SubscriptionTrendPoint[] | undefined>(
    undefined,
  );
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const [vendors, setVendors] = useState<VendorSubRow[]>([]);
  const [totalVendors, setTotalVendors] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filter, setFilter] = useState<SubscriptionFilter>({ kind: "all" });
  const [billingCycle, setBillingCycle] = useState<BillingCycleKey | "all">(
    "all",
  );
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tableLoading, setTableLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [detailVendor, setDetailVendor] = useState<VendorSubRow | null>(null);
  const [grantVendor, setGrantVendor] = useState<VendorSubRow | null>(null);
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [grantSubmitting, setGrantSubmitting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const periodLabel = useMemo(
    () =>
      PERIOD_OPTIONS.find((opt) => opt.value === period)?.label ||
      "Last 30 Days",
    [period],
  );

  const buildVendorQueryParams = useCallback(
    (includePagination: boolean) => ({
      ...(includePagination ? { page, limit: pageSize } : {}),
      search: debouncedSearch || undefined,
      planStatus: filter.kind === "status" ? filter.status : "all",
      planName: filter.kind === "plan" ? filter.planName : undefined,
      billingCycle: billingCycle !== "all" ? billingCycle : undefined,
      sortOrder,
    }),
    [page, pageSize, debouncedSearch, filter, billingCycle, sortOrder],
  );

  const applyAnalyticsResponse = useCallback(
    (data: RevenueAnalyticsData) => {
      if (data.vendorMix) setVendorMix(data.vendorMix);
      setPlanBreakdown(
        Array.isArray(data.revenueByPlan) ? data.revenueByPlan : [],
      );
      setCycleBreakdown(
        Array.isArray(data.revenueByCycle) ? data.revenueByCycle : [],
      );
      setPaidVendorPlans(
        Array.isArray(data.paidVendorsByPlan) ? data.paidVendorsByPlan : [],
      );
      setTrend(Array.isArray(data.trend) ? data.trend : undefined);

      if (Array.isArray(data.availablePlans)) {
        setAvailablePlans(data.availablePlans);
      } else if (Array.isArray(data.revenueByPlan)) {
        setAvailablePlans(
          data.revenueByPlan
            .map((p) => p.plan)
            .filter((name) => name && name.toLowerCase() !== "free"),
        );
      }
    },
    [],
  );

  const fetchAnalyticsResult = useCallback(async (): Promise<
    | { status: "unauthorized" }
    | { status: "error"; error: string }
    | { status: "ok"; data: RevenueAnalyticsData }
  > => {
    try {
      const res = await apiFetch(API_ENDPOINTS.analytics.revenue, {
        params: { period },
      });
      if (res.status === 401) return { status: "unauthorized" };
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json.data) {
        return {
          status: "error",
          error:
            (json?.error?.message as string) ||
            "Failed to load subscription analytics.",
        };
      }
      return {
        status: "ok",
        data: json.data as RevenueAnalyticsData,
      };
    } catch {
      return {
        status: "error",
        error: "Unable to reach server.",
      };
    }
  }, [period]);

  const fetchVendorsResult = useCallback(async (): Promise<
    | { status: "unauthorized" }
    | { status: "error"; error: string }
    | { status: "ok"; rows: VendorSubRow[]; total: number }
  > => {
    try {
      const res = await apiFetch(API_ENDPOINTS.vendors.list, {
        params: buildVendorQueryParams(true),
      });
      if (res.status === 401) return { status: "unauthorized" };
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        return {
          status: "error",
          error:
            (json?.error?.message as string) ||
            "Failed to load subscriber list.",
        };
      }
      const rows = Array.isArray(json.data?.items)
        ? (json.data.items as VendorSubRow[])
        : [];
      return {
        status: "ok",
        rows,
        total: Number(json.data?.pagination?.total ?? rows.length) || 0,
      };
    } catch {
      return {
        status: "error",
        error: "Unable to reach server.",
      };
    }
  }, [buildVendorQueryParams]);

  const handleAnalyticsOutcome = useCallback(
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
        applyAnalyticsResponse(result.data);
      }
      setAnalyticsLoading(false);
    },
    [router, applyAnalyticsResponse],
  );

  const handleVendorsOutcome = useCallback(
    (result: Awaited<ReturnType<typeof fetchVendorsResult>>) => {
      if (result.status === "unauthorized") {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (result.status === "error") {
        setError((prev) => prev || result.error);
      } else {
        setVendors(result.rows);
        setTotalVendors(result.total);
      }
      setTableLoading(false);
    },
    [router],
  );

  const loadAnalytics = useCallback(async () => {
    const result = await fetchAnalyticsResult();
    handleAnalyticsOutcome(result);
  }, [fetchAnalyticsResult, handleAnalyticsOutcome]);

  const loadVendors = useCallback(async () => {
    const result = await fetchVendorsResult();
    handleVendorsOutcome(result);
  }, [fetchVendorsResult, handleVendorsOutcome]);

  useEffect(() => {
    let cancelled = false;
    void fetchAnalyticsResult().then((result) => {
      if (!cancelled) handleAnalyticsOutcome(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAnalyticsResult, handleAnalyticsOutcome]);

  useEffect(() => {
    let cancelled = false;
    void fetchVendorsResult().then((result) => {
      if (!cancelled) handleVendorsOutcome(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchVendorsResult, handleVendorsOutcome]);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const res = await apiFetch(API_ENDPOINTS.plans.list, {
          params: { country: "India", includeFree: false },
        });
        if (!res.ok) return;
        const json = await res.json().catch(() => null);
        if (json?.success && Array.isArray(json.data)) {
          setPlans(json.data);
        }
      } catch {
        // Plans will retry when modal opens if needed.
      }
    };
    void loadPlans();
  }, []);

  const handleRefreshAll = () => {
    setAnalyticsLoading(true);
    setTableLoading(true);
    void Promise.all([loadAnalytics(), loadVendors()]);
  };

  const handleFilterChange = (nextFilter: SubscriptionFilter) => {
    setTableLoading(true);
    setFilter(nextFilter);
    if (nextFilter.kind === "status" && nextFilter.status === "free") {
      setBillingCycle("all");
    }
    setPage(1);
  };

  const handleBillingCycleChange = (nextCycle: BillingCycleKey | "all") => {
    setTableLoading(true);
    setBillingCycle(nextCycle);
    setPage(1);
  };

  const handleSelectPlanSlice = (selection: {
    planName?: string;
    billingCycle?: BillingCycleKey;
  }) => {
    const samePlan =
      (!selection.planName && filter.kind === "all") ||
      (selection.planName &&
        filter.kind === "plan" &&
        filter.planName.toLowerCase() === selection.planName.toLowerCase());
    const sameCycle =
      (selection.billingCycle ?? "all") === billingCycle;

    setTableLoading(true);
    if (samePlan && sameCycle) {
      setFilter({ kind: "all" });
      setBillingCycle("all");
    } else {
      setFilter(
        selection.planName
          ? { kind: "plan", planName: selection.planName }
          : { kind: "all" },
      );
      setBillingCycle(selection.billingCycle ?? "all");
    }
    setPage(1);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setError(null);
    try {
      const res = await apiFetch(API_ENDPOINTS.vendors.list, {
        params: {
          ...buildVendorQueryParams(false),
          format: "csv",
        },
      });
      if (!res.ok) {
        setError("Failed to export subscribers CSV.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "subscriptions_vendors.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Failed to export subscribers CSV.");
    } finally {
      setExporting(false);
    }
  };

  const handleGrantSubmit = async (payload: {
    planId: number;
    billingCycle: "monthly" | "annual" | "custom";
    durationDays?: number;
    startFrom?: "auto" | "today";
    amount?: number;
    refNo: string;
  }) => {
    if (!grantVendor) return;
    setGrantSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch(
        API_ENDPOINTS.vendors.grantSubscription(grantVendor.vendorId),
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error?.message || "Failed to activate subscription.");
        return;
      }
      setGrantVendor(null);
      await Promise.all([loadAnalytics(), loadVendors()]);
    } catch {
      setError("Unable to reach server while activating subscription.");
    } finally {
      setGrantSubmitting(false);
    }
  };

  const refreshing = analyticsLoading || tableLoading;

  return (
    <div className="space-y-6">
      {/* Header + Period Selector + Refresh */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Subscriptions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live breakdown of free vs paid subscribers and plan distribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-600" />
            <select
              value={period}
              onChange={(e) => {
                setAnalyticsLoading(true);
                setPeriod(e.target.value as RevenuePeriodKey);
              }}
              className="cursor-pointer appearance-none rounded-xl border border-sky-200 bg-white py-2 pl-9 pr-9 text-[13px] font-semibold text-slate-900 shadow-2xs outline-none transition focus:border-sky-400"
              aria-label="Subscription Analytics Period"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>

          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={refreshing}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-sky-700 shadow-2xs transition hover:bg-sky-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <SubscriptionKpiCards
        vendorMix={vendorMix}
        activeFilter={filter}
        onSelectFilter={handleFilterChange}
      />

      {/* Middle Row: Donut + Trend Bar Chart */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <SubscribersByPlanCard
            items={planBreakdown}
            cycleItems={cycleBreakdown}
            paidVendorItems={paidVendorPlans}
            periodLabel={periodLabel}
            activeFilter={filter}
            activeCycle={billingCycle}
            onSelectSlice={handleSelectPlanSlice}
          />
        </div>
        <div className="xl:col-span-7">
          <SubscriptionTrendCard trend={trend} periodLabel={periodLabel} />
        </div>
      </div>

      {/* Bottom Row: Filter Pills + Search + Export + Subscribers Table */}
      <SubscribersTableCard
        vendors={vendors}
        total={totalVendors}
        page={page}
        pageSize={pageSize}
        loading={tableLoading}
        exporting={exporting}
        availablePlans={availablePlans}
        activeFilter={filter}
        billingCycle={billingCycle}
        sortOrder={sortOrder}
        search={searchInput}
        onFilterChange={handleFilterChange}
        onBillingCycleChange={handleBillingCycleChange}
        onSortOrderChange={(nextSort) => {
          setTableLoading(true);
          setSortOrder(nextSort);
          setPage(1);
        }}
        onSearchChange={setSearchInput}
        onPageChange={(nextPage) => {
          setTableLoading(true);
          setPage(nextPage);
        }}
        onPageSizeChange={(nextSize) => {
          setTableLoading(true);
          setPageSize(nextSize);
          setPage(1);
        }}
        onExportCsv={() => void handleExportCsv()}
        onViewDetails={(v) => setDetailVendor(v)}
        onGrantPlan={(v) => setGrantVendor(v)}
      />

      {/* Modals */}
      {detailVendor && (
        <VendorSubscriptionDetailModal
          key={detailVendor.vendorId}
          vendor={detailVendor}
          onClose={() => setDetailVendor(null)}
          onGrantPlan={(v) => setGrantVendor(v)}
        />
      )}

      {grantVendor && (
        <GrantSubscriptionModal
          key={grantVendor.vendorId}
          vendor={grantVendor}
          plans={plans}
          submitting={grantSubmitting}
          onClose={() => setGrantVendor(null)}
          onSubmit={(payload) => void handleGrantSubmit(payload)}
        />
      )}
    </div>
  );
}
