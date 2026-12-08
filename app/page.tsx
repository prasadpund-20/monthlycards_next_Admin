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
  VendorPlanMixCard,
  VendorPlanMixData,
} from "./components/dashboard/VendorPlanMixCard";

const FALLBACK_LIFETIME: LifetimeKpisData = {
  vendors: 4105,
  customers: 49731,
  ordersViaVendor: 1228262,
  ordersViaCustomer: 48845,
  ordersCombined: 1277107,
  revenue: 84276540,
  subscriptions: 4603,
  appDownloads: 0,
  openHelpQueries: 1,
};

const FALLBACK_TODAY: TodaySnapshotData = {
  vendors: 24,
  customers: 428,
  activeVendors: 2981,
  activeCustomers: 76340,
  ordersCombined: 1482,
  revenue: 426000,
  subscriptions: 56,
};

const FALLBACK_PERIOD: PeriodSummaryData = {
  vendorsNew: 312,
  customersNew: 11840,
  ordersCombined: 42650,
  activeVendors: 3206,
  dormantVendors: 1686,
  activeCustomers: 79540,
  revenue: 5642000,
  subscriptions: 1240,
};

const FALLBACK_MIX: VendorPlanMixData = {
  totalVendors: 4105,
  free: 3046,
  activePaid: 782,
  expiredPaid: 277,
  paidConversionPct: 19.0,
};

const FALLBACK_SERIES: DashboardSeriesPoint[] = [
  { key: "2026-01", revenue: 4900000, ordersViaVendor: 15000, ordersViaCustomer: 11000, ordersTotal: 26000 },
  { key: "2026-02", revenue: 5900000, ordersViaVendor: 17000, ordersViaCustomer: 12000, ordersTotal: 29000 },
  { key: "2026-03", revenue: 6700000, ordersViaVendor: 19000, ordersViaCustomer: 13000, ordersTotal: 32000 },
  { key: "2026-04", revenue: 6200000, ordersViaVendor: 18000, ordersViaCustomer: 13000, ordersTotal: 31000 },
  { key: "2026-05", revenue: 6500000, ordersViaVendor: 19000, ordersViaCustomer: 14000, ordersTotal: 33000 },
  { key: "2026-06", revenue: 7300000, ordersViaVendor: 20000, ordersViaCustomer: 15000, ordersTotal: 35000 },
  { key: "2026-07", revenue: 7400000, ordersViaVendor: 20000, ordersViaCustomer: 15000, ordersTotal: 35000 },
  { key: "2026-08", revenue: 6900000, ordersViaVendor: 19000, ordersViaCustomer: 14000, ordersTotal: 33000 },
  { key: "2026-09", revenue: 7200000, ordersViaVendor: 19000, ordersViaCustomer: 14000, ordersTotal: 33000 },
  { key: "2026-10", revenue: 7300000, ordersViaVendor: 19000, ordersViaCustomer: 14000, ordersTotal: 33000 },
  { key: "2026-11", revenue: 7900000, ordersViaVendor: 20000, ordersViaCustomer: 15000, ordersTotal: 35000 },
  { key: "2026-12", revenue: 8300000, ordersViaVendor: 21000, ordersViaCustomer: 16000, ordersTotal: 37000 },
];

const FALLBACK_DOWNLOADS: DownloadLeadItem[] = [
  { id: 1, deviceModel: "Motorola Edge 30", platform: "Android", city: "Mumbai", source: "Play Store", installedAt: "10m ago", loggedIn: true, vendorName: "Aqua Pure Supply", mobile: "+91 98201 44510" },
  { id: 2, deviceModel: "Redmi Note 13", platform: "Android", city: "Pune", source: "Organic", installedAt: "28m ago", loggedIn: false },
  { id: 3, deviceModel: "iPhone 14", platform: "iOS", city: "Delhi", source: "App Store", installedAt: "1h ago", loggedIn: true, vendorName: "Himalaya Water", mobile: "+91 98112 77890" },
];

const FALLBACK_EXPIRING: ExpiringVendorItem[] = [
  { vendorId: 5042, name: "Aqua Pure Supply", plan: "Pro", expiresIn: "Expires in 2 days" },
  { vendorId: 5041, name: "Himalaya Water", plan: "Pro", expiresIn: "Expires in 3 days" },
  { vendorId: 5040, name: "Blue Drop Jars", plan: "Pro", expiresIn: "Expires in 4 days" },
];

const FALLBACK_PLAN_REV: PlanRevenueItem[] = [
  { plan: "Pro", count: 1420, revenue: 65245320 },
  { plan: "Supreme", count: 310, revenue: 14532120 },
];

const FALLBACK_CITIES: TopCityItem[] = [
  { city: "Mumbai", vendorsCount: 365 },
  { city: "Delhi", vendorsCount: 274 },
  { city: "Pune", vendorsCount: 221 },
  { city: "Hyderabad", vendorsCount: 186 },
  { city: "Chennai", vendorsCount: 146 },
];

export default function HomePage() {
  const router = useRouter();
  const now = new Date();
  const [periodType, setPeriodType] = useState("rolling");
  const [windowDays, setWindowDays] = useState("30");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [periodLabel, setPeriodLabel] = useState("Last 30 Days");

  const [lifetime, setLifetime] = useState<LifetimeKpisData>(FALLBACK_LIFETIME);
  const [today, setToday] = useState<TodaySnapshotData>(FALLBACK_TODAY);
  const [period, setPeriod] = useState<PeriodSummaryData>(FALLBACK_PERIOD);
  const [vendorMix, setVendorMix] = useState<VendorPlanMixData>(FALLBACK_MIX);
  const [series, setSeries] = useState<DashboardSeriesPoint[]>(FALLBACK_SERIES);
  const [downloads, setDownloads] = useState<DownloadLeadItem[]>(FALLBACK_DOWNLOADS);
  const [expiring, setExpiring] = useState<ExpiringVendorItem[]>(FALLBACK_EXPIRING);
  const [planRevenue, setPlanRevenue] = useState<PlanRevenueItem[]>(FALLBACK_PLAN_REV);
  const [totalPlanRevenue, setTotalPlanRevenue] = useState(79777440);
  const [topCities, setTopCities] = useState<TopCityItem[]>(FALLBACK_CITIES);
  const [loading, setLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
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
        apiFetch(API_ENDPOINTS.analytics.revenue),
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

      if (dashRes.ok) {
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
    } catch {
      // Keep fallback preview data when offline or unauthenticated.
    } finally {
      setLoading(false);
    }
  }, [periodType, windowDays, year, month, router]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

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

      <LifetimeKpisCard data={lifetime} />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <TodaySnapshotCard data={today} />
        <PeriodSummaryCard data={period} periodBadge={periodBadge} />
        <VendorPlanMixCard data={vendorMix} />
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
