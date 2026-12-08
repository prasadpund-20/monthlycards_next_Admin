"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import { PageHeader } from "../components/PageHeader";
import { LinkAnalyticsSummary } from "../components/link-analytics/LinkAnalyticsSummary";
import {
  FeatureTotalItem,
  LinkAnalyticsItem,
  LinkAnalyticsTable,
} from "../components/link-analytics/LinkAnalyticsTable";

export default function LinkAnalyticsPage() {
  const router = useRouter();
  const [items, setItems] = useState<LinkAnalyticsItem[]>([]);
  const [featureTotals, setFeatureTotals] = useState<FeatureTotalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

    const fetchAnalyticsResult = useCallback(async (): Promise<
      | { status: "unauthorized" }
      | { status: "error"; error: string }
      | { status: "ok"; items: LinkAnalyticsItem[]; featureTotals: FeatureTotalItem[] }
    > => {
      try {
          const res = await apiFetch(API_ENDPOINTS.analytics.links, {
            params: { limit: 100 },
          });
          if (res.status === 401) return { status: "unauthorized" };
          const json = await res.json().catch(() => null);
          if (!res.ok || !json?.success || !json.data) {
            return {
              status: "error",
              error:
                (json?.error?.message as string) ||
                "Failed to load link analytics.",
            };
          }
          return {
            status: "ok",
            items: Array.isArray(json.data.items)
              ? (json.data.items as LinkAnalyticsItem[])
              : [],
            featureTotals: Array.isArray(json.data.featureTotals)
              ? (json.data.featureTotals as FeatureTotalItem[])
              : [],
          };
        } catch {
          return { status: "error", error: "Unable to reach server." };
        }
    }, []);

    const applyAnalyticsResult = useCallback(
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
          setItems(result.items);
          setFeatureTotals(result.featureTotals);
        }
        setLoading(false);
      },
      [router],
    );

    const loadAnalytics = useCallback(async () => {
      setLoading(true);
      setError(null);
      const result = await fetchAnalyticsResult();
      applyAnalyticsResult(result);
    }, [fetchAnalyticsResult, applyAnalyticsResult]);

    useEffect(() => {
    let cancelled = false;
    void fetchAnalyticsResult().then((result) => {
      if (!cancelled) applyAnalyticsResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAnalyticsResult, applyAnalyticsResult]);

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

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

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
