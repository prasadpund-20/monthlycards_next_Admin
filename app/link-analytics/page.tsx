"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { LinkAnalyticsSummary } from "../components/link-analytics/LinkAnalyticsSummary";
import {
  FeatureTotalItem,
  LinkAnalyticsItem,
  LinkAnalyticsTable,
} from "../components/link-analytics/LinkAnalyticsTable";

const FALLBACK_FEATURES: FeatureTotalItem[] = [
  { name: "Cards", visits: 8789475 },
  { name: "Backdated Payment", visits: 3175361 },
  { name: "Backdated Entry", visits: 102416 },
  { name: "Add Customer", visits: 68294 },
  { name: "Add Customer Product", visits: 52577 },
  { name: "Add Todays Payment", visits: 9978 },
  { name: "Add Product", visits: 6042 },
  { name: "Delete Customer Product", visits: 3681 },
  { name: "Add Route", visits: 2382 },
  { name: "Add Driver", visits: 1353 },
];

const FALLBACK_ITEMS: LinkAnalyticsItem[] = [
  { id: 1, name: "Cards", count: 18420, vendorId: 5109, driverId: null, vendorName: "Aqua Pure Supply" },
  { id: 2, name: "Backdated Payment", count: 6420, vendorId: 5109, driverId: null, vendorName: "Aqua Pure Supply" },
  { id: 3, name: "Add Customer", count: 1420, vendorId: 4821, driverId: 112, vendorName: "Himalaya Water" },
  { id: 4, name: "Add Product", count: 890, vendorId: 4930, driverId: null, vendorName: "Blue Drop Jars" },
  { id: 5, name: "Add Driver", count: 310, vendorId: 4712, driverId: null, vendorName: "City Springs" },
];

export default function LinkAnalyticsPage() {
  const [items, setItems] = useState<LinkAnalyticsItem[]>(FALLBACK_ITEMS);
  const [featureTotals, setFeatureTotals] =
    useState<FeatureTotalItem[]>(FALLBACK_FEATURES);
  const [loading, setLoading] = useState(false);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(API_ENDPOINTS.analytics.links, { limit: 100 }),
        { credentials: "include" },
      );
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json.data) {
        setItems(json.data.items ?? []);
        setFeatureTotals(json.data.featureTotals ?? []);
      }
    } catch {
      // Keep preview data when backend is offline or unauthenticated.
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAnalytics();
  }, []);

  const totalVisits = featureTotals.reduce((acc, f) => acc + f.visits, 0);
  const topFeature = featureTotals[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Link Analytics"
          description="App feature usage & visits across vendors and drivers."
        />

        <button
          type="button"
          onClick={() => void loadAnalytics()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2 text-[13px] font-semibold text-black shadow-2xs transition hover:bg-sky-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 text-sky-600 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      <LinkAnalyticsSummary
        totalVisits={totalVisits}
        uniqueFeatures={featureTotals.length}
        topFeatureName={topFeature?.name ?? "—"}
        topFeatureVisits={topFeature?.visits ?? 0}
      />

      <LinkAnalyticsTable
        items={items}
        featureTotals={featureTotals}
        loading={loading}
      />
    </div>
  );
}
