"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import { DashboardHeader } from "./components/dashboard/DashboardHeader";
import {
  ExpiringSoonCard,
  ExpiringVendorItem,
} from "./components/dashboard/ExpiringSoonCard";
import {
  LifetimeKpisCard,
  LifetimeKpisData,
} from "./components/dashboard/LifetimeKpisCard";
import {
  PeriodSummaryCard,
  PeriodSummaryData,
} from "./components/dashboard/PeriodSummaryCard";
import {
  DownloadLeadItem,
  RecentDownloadsCard,
} from "./components/dashboard/RecentDownloadsCard";
import {
  PlanRevenueItem,
  RevenueByPlanCard,
} from "./components/dashboard/RevenueByPlanCard";
import {
  DashboardSeriesPoint,
  RevenueOrdersTrendCard,
} from "./components/dashboard/RevenueOrdersTrendCard";
import {
  TodaySnapshotCard,
  TodaySnapshotData,
} from "./components/dashboard/TodaySnapshotCard";
import { TopCitiesCard, TopCityItem } from "./components/dashboard/TopCitiesCard";
import {
  VendorMixFilterState,
  VendorPlanMixCard,
  VendorPlanMixData,
} from "./components/dashboard/VendorPlanMixCard";

const EMPTY_LIFETIME: LifetimeKpisData = {
  vendors: 0,
  customers: 0,
  ordersViaVendor: 0,
  ordersViaCustomer: 0,
  ordersCombined: 0,
  revenue: 0,
  subscriptions: 0,
  appDownloads: 0,
  openHelpQueries: 0,
};

const EMPTY_TODAY: TodaySnapshotData = {
  vendors: 0,
  customers: 0,
  activeVendors: 0,
  activeCustomers: 0,
  ordersCombined: 0,
  revenue: 0,
  subscriptions: 0,
};

const EMPTY_PERIOD: PeriodSummaryData = {
  vendorsNew: 0,
  customersNew: 0,
  ordersCombined: 0,
  activeVendors: 0,
  dormantVendors: 0,
  activeCustomers: 0,
  revenue: 0,
  subscriptions: 0,
};

const EMPTY_MIX: VendorPlanMixData = {
  totalVendors: 0,
  free: 0,
  activePaid: 0,
  expiredPaid: 0,
  paidConversionPct: 0,
};

export default function HomePage() {
  const router = useRouter();
  const now = new Date();
  const [periodType, setPeriodType] = useState("rolling");
  const [windowDays, setWindowDays] = useState("30");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [periodLabel, setPeriodLabel] = useState("Last 30 Days");

  const [lifetime, setLifetime] = useState<LifetimeKpisData>(EMPTY_LIFETIME);
  const [today, setToday] = useState<TodaySnapshotData>(EMPTY_TODAY);
  const [period, setPeriod] = useState<PeriodSummaryData>(EMPTY_PERIOD);
  const [vendorMix, setVendorMix] = useState<VendorPlanMixData>(EMPTY_MIX);
  const [series, setSeries] = useState<DashboardSeriesPoint[]>([]);
  const [downloads, setDownloads] = useState<DownloadLeadItem[]>([]);
  const [expiring, setExpiring] = useState<ExpiringVendorItem[]>([]);
  const [planRevenue, setPlanRevenue] = useState<PlanRevenueItem[]>([]);
  const [totalPlanRevenue, setTotalPlanRevenue] = useState(0);
  const [topCities, setTopCities] = useState<TopCityItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mixFilter, setMixFilter] = useState<VendorMixFilterState>({
    period: "all",
    plan: "all",
    from: "",
    to: "",
  });
  const [mixLoading, setMixLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [dashRes, revRes, cohortRes, dlRes] = await Promise.all([
        apiFetch(API_ENDPOINTS.dashboard.overview, {
          params: {
            periodType,
            windowDays: periodType === "rolling" ? windowDays : undefined,
            year: periodType !== "rolling" ? year : undefined,
            month: periodType === "month" ? month : undefined,
          },
        }),
        apiFetch(API_ENDPOINTS.analytics.revenue, {
          params: {
            mixPeriod: mixFilter.period,
            mixPlan: mixFilter.plan,
            mixFrom: mixFilter.period === "custom" ? mixFilter.from : undefined,
            mixTo: mixFilter.period === "custom" ? mixFilter.to : undefined,
          },
        }),
        apiFetch(API_ENDPOINTS.marketing.cohorts, {
          params: {
            cohort: "expiring_soon",
            limit: 5,
          },
        }),
        apiFetch(API_ENDPOINTS.activity.downloads, {
          params: { limit: 10 },
        }),
      ]);

      if (
        dashRes.status === 401 ||
        revRes.status === 401 ||
        cohortRes.status === 401 ||
        dlRes.status === 401
      ) {
        clearAdminSession();
        router.replace("/login");
        return;
      }

      if (!dashRes.ok) {
        const errBody = await dashRes.json().catch(() => null);
        setLoadError(errBody?.error?.message || `Dashboard API failed (${dashRes.status})`);
      } else {
        const j = await dashRes.json();
        if (j?.success && j.data) {
          if (j.data.meta?.periodLabel) setPeriodLabel(j.data.meta.periodLabel);
          if (j.data.lifetime) setLifetime(j.data.lifetime);
          if (j.data.today) setToday(j.data.today);
          if (j.data.period) setPeriod(j.data.period);
          if (Array.isArray(j.data.series)) setSeries(j.data.series);
        }
      }

      if (revRes.ok) {
        const r = await revRes.json();
        if (r?.success && r.data) {
          if (r.data.vendorMix) setVendorMix(r.data.vendorMix);
          if (Array.isArray(r.data.revenueByPlan)) setPlanRevenue(r.data.revenueByPlan);
          if (typeof r.data.totalRevenue === "number") setTotalPlanRevenue(r.data.totalRevenue);
          if (Array.isArray(r.data.topCitiesByVendors)) setTopCities(r.data.topCitiesByVendors);
        }
      }

      if (cohortRes.ok) {
        const c = await cohortRes.json();
        const rawItems = c?.data?.items;
        if (c?.success && Array.isArray(rawItems)) {
          setExpiring(
            rawItems.slice(0, 5).map((v: Record<string, unknown>) => ({
              vendorId: Number(v.vendorId || 0),
              name: String(v.name || "Vendor"),
              plan: String(v.subscriptionType || v.effectiveStatus || "Pro"),
              expiresIn:
                v.daysRemaining !== undefined
                  ? `Expires in ${v.daysRemaining}d`
                  : String(v.endDate || ""),
            })),
          );
        }
      }

      if (dlRes.ok) {
        const d = await dlRes.json();
        const recent = d?.data?.appDownloads?.recentInstalls;
        const signups = d?.data?.vendorSignups;
        if (d?.success && Array.isArray(recent)) {
          const signupMap = new Map<number, Record<string, unknown>>();
          if (Array.isArray(signups)) {
            for (const s of signups) {
              signupMap.set(Number(s.vendorId), s);
            }
          }
          setDownloads(
            recent.map((r: Record<string, unknown>, idx: number) => {
              const vId = Number(r.vendorId || 0);
              const linked = vId ? signupMap.get(vId) : undefined;
              const isLoggedIn = Boolean(r.linkedUserId || linked);
              return {
                id: Number(r.id || idx + 1),
                deviceModel: String(r.deviceModel || r.platform || "Device"),
                platform: String(r.platform || "android"),
                city: String(r.cityName || "Unknown"),
                source: String(r.installSource || "organic"),
                installedAt: String(r.installedAt || "").slice(0, 10),
                loggedIn: isLoggedIn,
                vendorName: linked ? String(linked.name || "") : undefined,
                mobile: linked ? String(linked.contact || "") : undefined,
              };
            }),
          );
        }
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [periodType, windowDays, year, month, router]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleMixFilterChange = useCallback(
    async (next: VendorMixFilterState) => {
      setMixFilter(next);
      if (next.period === "custom" && (!next.from || !next.to)) return;
      setMixLoading(true);
      try {
        const revRes = await apiFetch(API_ENDPOINTS.analytics.revenue, {
          params: {
            mixPeriod: next.period,
            mixPlan: next.plan,
            mixFrom: next.period === "custom" ? next.from : undefined,
            mixTo: next.period === "custom" ? next.to : undefined,
          },
        });
        if (revRes.status === 401) {
          clearAdminSession();
          router.replace("/login");
          return;
        }
        if (revRes.ok) {
          const r = await revRes.json();
          if (r?.success && r.data?.vendorMix) {
            setVendorMix(r.data.vendorMix);
          }
        }
      } finally {
        setMixLoading(false);
      }
    },
    [router],
  );

  const periodBadge =
    periodType === "rolling"
      ? windowDays === "1"
        ? "Today"
        : `Last ${windowDays} Days`
      : periodLabel;

  return (
    <div className="space-y-6">
      <DashboardHeader
        periodType={periodType}
        onPeriodTypeChange={setPeriodType}
        windowDays={windowDays}
        onWindowDaysChange={setWindowDays}
        year={year}
        month={month}
        onYearMonthChange={(y, m) => {
          setYear(y);
          setMonth(m);
        }}
        periodLabel={periodLabel}
        loading={loading}
        onRefresh={() => void loadDashboard()}
      />

      {loadError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      <LifetimeKpisCard data={lifetime} />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <TodaySnapshotCard data={today} />
        <PeriodSummaryCard data={period} periodBadge={periodBadge} />
        <VendorPlanMixCard
          data={vendorMix}
          filter={mixFilter}
          onFilterChange={(next) => void handleMixFilterChange(next)}
          loading={mixLoading}
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <RevenueOrdersTrendCard series={series} />
        </div>
        <div className="xl:col-span-4">
          <RecentDownloadsCard items={downloads} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <ExpiringSoonCard items={expiring} />
        <RevenueByPlanCard items={planRevenue} totalRevenue={totalPlanRevenue} />
        <TopCitiesCard items={topCities} />
      </section>
    </div>
  );
}
