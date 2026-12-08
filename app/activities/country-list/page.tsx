"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import {
  CountryListTable,
  CountryStatRow,
} from "../../components/activities/CountryListTable";
import { VendorSummaryStrip } from "../../components/vendor/VendorSummaryStrip";

export default function CountryListPage() {
  const [items, setItems] = useState<CountryStatRow[]>([]);
  const [summary, setSummary] = useState({
    vendors: 0,
    customers: 0,
    activeToday: 0,
    revenueToday: 0,
  });
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [countriesRes, dashRes] = await Promise.all([
        fetch(buildApiUrl(API_ENDPOINTS.analytics.countries), {
          credentials: "include",
        }),
        fetch(buildApiUrl(API_ENDPOINTS.dashboard.overview), {
          credentials: "include",
        }),
      ]);
      if (countriesRes.ok) {
        const json = await countriesRes.json();
        if (json?.success && Array.isArray(json.data)) {
          setItems(json.data);
        }
      }
      if (dashRes.ok) {
        const dashJson = await dashRes.json();
        if (dashJson?.success && dashJson.data) {
          setSummary({
            vendors: dashJson.data.lifetime?.vendors ?? 0,
            customers: dashJson.data.lifetime?.customers ?? 0,
            activeToday: dashJson.data.today?.activeVendors ?? 0,
            revenueToday: dashJson.data.today?.revenue ?? 0,
          });
        }
      }
    } catch {
      // Keep preview data when offline/unauthenticated.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleExportCsv = () => {
    const header = [
      "Code",
      "Country",
      "States",
      "Cities",
      "Vendors",
      "Customers",
      "Total Orders",
      "Revenue",
    ];
    const rows = items.map((c) => [
      c.code,
      `"${c.countryName.replace(/"/g, '""')}"`,
      c.states,
      c.cities,
      c.vendors,
      c.customers,
      c.totalOrders,
      c.revenue,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "country_list.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-3">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-black">
          Country List
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-black shadow-2xs transition hover:bg-sky-50"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-sky-400/30 transition hover:brightness-105 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <VendorSummaryStrip
        totalVendors={summary.vendors}
        totalCustomers={summary.customers}
        activeToday={summary.activeToday}
        revenueToday={summary.revenueToday}
      />

      <CountryListTable items={items} loading={loading} />
    </div>
  );
}
