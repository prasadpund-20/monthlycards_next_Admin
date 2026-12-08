"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  DownloadCloud,
  Globe,
  RefreshCw,
  Smartphone,
  UserCheck,
  UserX,
} from "lucide-react";

export interface AppDownloadInstallRow {
  id: number;
  deviceId: string;
  platform: string;
  appFlavor: string;
  appVersion: string;
  osVersion: string;
  deviceModel: string;
  installSource: string;
  utmCampaign?: string;
  installedAt: string;
  lastSeenAt?: string;
  linkedRole?: string;
  linkedUserId?: number | null;
  vendorId?: number | null;
  countryName?: string;
  cityName?: string;
  isReinstall?: boolean;
  linkedAccountName?: string | null;
  linkedAccountContact?: string | null;
}

export interface AppDownloadsAnalyticsData {
  range: { fromDate: string; toDate: string };
  totals: {
    totalInstalls: number;
    linkedAccounts: number;
    uniqueLinkedUsers?: number;
    reinstalls?: number;
    unlinkedAnonymous: number;
  };
  breakdown: {
    daily: { date: string; count: number }[];
    byPlatform: Record<string, number>;
    byFlavor: Record<string, number>;
    bySource: Record<string, number>;
    byCampaign: Record<string, number>;
  };
  vendorFunnel?: {
    vendorAppInstalls: number;
    registeredVendorsLinked: number;
    activatedWithFirstCard: number;
    convertedToPaid: number;
  };
  recentInstalls: AppDownloadInstallRow[];
}

interface AppDownloadInsightsProps {
  analytics: AppDownloadsAnalyticsData | null;
  loading: boolean;
  title?: string;
  showFunnel?: boolean;
}

const SOURCE_LABELS: Record<string, string> = {
  play_store: "Play Store",
  app_store: "App Store",
  direct_apk: "Direct APK",
  qr_scan: "QR Scan",
  whatsapp: "WhatsApp",
  website: "Website",
  organic: "Organic",
};

export function AppDownloadInsights({
  analytics,
  loading,
  title = "Recent Downloaders",
  showFunnel = false,
}: AppDownloadInsightsProps) {
  const [filter, setFilter] = useState<
    "all" | "linked" | "anonymous" | "reinstall"
  >("all");

  const totals = analytics?.totals ?? {
    totalInstalls: 0,
    linkedAccounts: 0,
    uniqueLinkedUsers: 0,
    reinstalls: 0,
    unlinkedAnonymous: 0,
  };

  const reinstalls = totals.reinstalls ?? 0;
  const newInstalls = Math.max(0, totals.totalInstalls - reinstalls);
  const uniqueUsers = totals.uniqueLinkedUsers ?? totals.linkedAccounts;

  const topSource = useMemo(() => {
    const entries = Object.entries(analytics?.breakdown?.bySource ?? {});
    if (!entries.length) return { label: "—", count: 0 };
    entries.sort((a, b) => b[1] - a[1]);
    return {
      label: SOURCE_LABELS[entries[0][0]] || entries[0][0],
      count: entries[0][1],
    };
  }, [analytics]);

  const platformSummary = useMemo(() => {
    const map = analytics?.breakdown?.byPlatform ?? {};
    const android = map.android ?? 0;
    const ios = map.ios ?? 0;
    const other = Object.entries(map)
      .filter(([k]) => k !== "android" && k !== "ios")
      .reduce((acc, [, v]) => acc + v, 0);
    return { android, ios, other };
  }, [analytics]);

  const filteredInstalls = useMemo(() => {
    const list = analytics?.recentInstalls ?? [];
    return list.filter((row) => {
      if (filter === "linked") return Boolean(row.linkedUserId);
      if (filter === "anonymous") return !row.linkedUserId;
      if (filter === "reinstall") return Boolean(row.isReinstall);
      return true;
    });
  }, [analytics, filter]);

  const funnel = analytics?.vendorFunnel;

  return (
    <div className="space-y-3">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">
              Total Installs
            </span>
            <DownloadCloud className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-1.5 text-[24px] font-bold text-slate-900">
            {totals.totalInstalls.toLocaleString("en-IN")}
          </div>
          <div className="mt-0.5 text-[11.5px] font-medium text-slate-500">
            {newInstalls.toLocaleString("en-IN")} new ·{" "}
            {reinstalls.toLocaleString("en-IN")} reinstalls
          </div>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">
              Logged-In Accounts
            </span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 text-[24px] font-bold text-emerald-600">
            {totals.linkedAccounts.toLocaleString("en-IN")}
          </div>
          <div className="mt-0.5 text-[11.5px] font-medium text-slate-500">
            {uniqueUsers.toLocaleString("en-IN")} unique users linked
          </div>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">
              Anonymous / Guest
            </span>
            <UserX className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-1.5 text-[24px] font-bold text-amber-600">
            {totals.unlinkedAnonymous.toLocaleString("en-IN")}
          </div>
          <div className="mt-0.5 text-[11.5px] font-medium text-slate-500">
            Opened app, not signed in yet
          </div>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-500">
              Top Install Source
            </span>
            <Globe className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-1.5 text-[22px] font-bold text-slate-900">
            {topSource.label}
          </div>
          <div className="mt-0.5 text-[11.5px] font-medium text-slate-500">
            Android {platformSummary.android} · iOS {platformSummary.ios}
            {platformSummary.other > 0 ? ` · Web ${platformSummary.other}` : ""}
          </div>
        </div>
      </div>

      {/* Optional Vendor Activation Funnel */}
      {showFunnel && funnel && (
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-sky-100 bg-sky-50/40 p-3.5 sm:grid-cols-4">
          <div className="rounded-xl bg-white px-3.5 py-2.5 shadow-2xs">
            <p className="text-[11px] font-semibold text-slate-500">
              1. App Installs
            </p>
            <p className="mt-0.5 text-[18px] font-bold text-slate-900">
              {funnel.vendorAppInstalls.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl bg-white px-3.5 py-2.5 shadow-2xs">
            <p className="text-[11px] font-semibold text-slate-500">
              2. Vendors Linked
            </p>
            <p className="mt-0.5 text-[18px] font-bold text-sky-700">
              {funnel.registeredVendorsLinked.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl bg-white px-3.5 py-2.5 shadow-2xs">
            <p className="text-[11px] font-semibold text-slate-500">
              3. First Card Created
            </p>
            <p className="mt-0.5 text-[18px] font-bold text-indigo-700">
              {funnel.activatedWithFirstCard.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl bg-white px-3.5 py-2.5 shadow-2xs">
            <p className="text-[11px] font-semibold text-slate-500">
              4. Converted to Paid
            </p>
            <p className="mt-0.5 text-[18px] font-bold text-emerald-600">
              {funnel.convertedToPaid.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      )}

      {/* Recent Downloaders Table */}
      <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/60 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-sky-600" />
            <h2 className="text-[14px] font-bold text-slate-900">
              {title} — {filteredInstalls.length.toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-sky-100 bg-white p-0.5 text-[11.5px] font-semibold">
            {(
              [
                { key: "all", label: "All" },
                { key: "linked", label: "Logged In" },
                { key: "anonymous", label: "Anonymous" },
                { key: "reinstall", label: `Reinstalls (${reinstalls})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                  filter === tab.key
                    ? "bg-sky-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading && !analytics ? (
            <div className="space-y-2.5 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded-xl bg-sky-50/80"
                />
              ))}
            </div>
          ) : filteredInstalls.length === 0 ? (
            <div className="py-10 text-center text-sm font-medium text-slate-500">
              No app installs recorded for this filter and date range.
            </div>
          ) : (
            <table className="w-full min-w-[760px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-sky-100 bg-sky-50/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3.5 py-2.5">Device &amp; OS</th>
                  <th className="px-3.5 py-2.5">App</th>
                  <th className="px-3.5 py-2.5">Location</th>
                  <th className="px-3.5 py-2.5">Source</th>
                  <th className="px-3.5 py-2.5">Install Type</th>
                  <th className="px-3.5 py-2.5">Linked Account</th>
                  <th className="px-3.5 py-2.5">Installed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-50">
                {filteredInstalls.map((row) => (
                  <tr key={row.id} className="transition hover:bg-sky-50/40">
                    <td className="px-3.5 py-2.5">
                      <div className="font-semibold text-slate-900">
                        {row.deviceModel || "Unknown Device"}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {row.platform}
                        {row.osVersion ? ` ${row.osVersion}` : ""}
                        {row.appVersion ? ` · v${row.appVersion}` : ""}
                      </div>
                    </td>

                    <td className="px-3.5 py-2.5">
                      <span className="inline-flex rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-sky-700">
                        {row.appFlavor || "vendor"}
                      </span>
                    </td>

                    <td className="px-3.5 py-2.5 text-slate-600">
                      {[row.cityName, row.countryName].filter(Boolean).join(", ") ||
                        "—"}
                    </td>

                    <td className="px-3.5 py-2.5">
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {SOURCE_LABELS[row.installSource] || row.installSource}
                      </span>
                      {row.utmCampaign && (
                        <p className="mt-0.5 text-[10.5px] text-slate-400">
                          {row.utmCampaign}
                        </p>
                      )}
                    </td>

                    <td className="px-3.5 py-2.5">
                      {row.isReinstall ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                          <RefreshCw className="h-3 w-3" />
                          Reinstall
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          New Install
                        </span>
                      )}
                    </td>

                    <td className="px-3.5 py-2.5">
                      {row.linkedUserId ? (
                        <div>
                          <div className="font-semibold text-slate-900">
                            {row.linkedAccountName ||
                              `${row.linkedRole || "User"} #${row.linkedUserId}`}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {row.linkedRole}
                            {row.linkedAccountContact
                              ? ` · ${row.linkedAccountContact}`
                              : ""}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Anonymous</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[12px] font-medium text-slate-600">
                      {row.installedAt || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
