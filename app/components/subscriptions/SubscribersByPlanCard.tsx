"use client";

import React, { useMemo, useState } from "react";
import { Layers } from "lucide-react";
import {
  BillingCycleKey,
  CycleRevenueRow,
  PaidVendorPlanRow,
  PlanRevenueRow,
  SubscriptionFilter,
} from "./types";

const DONUT_COLORS = [
  "#0284c7", // sky-600
  "#60a5fa", // blue-400
  "#6366f1", // indigo-500
  "#a855f7", // purple-500
  "#10b981", // emerald-500
  "#f59e0b", // amber-500
  "#ec4899", // pink-500
];

type BreakdownView = "plan_cycle" | "cycle" | "accounts";

interface SliceRow {
  key: string;
  label: string;
  planName?: string;
  billingCycle?: string;
  count: number;
  revenue: number;
  subNote?: string;
}

interface SubscribersByPlanCardProps {
  items: PlanRevenueRow[];
  cycleItems?: CycleRevenueRow[];
  paidVendorItems?: PaidVendorPlanRow[];
  periodLabel: string;
  activeFilter: SubscriptionFilter;
  activeCycle: BillingCycleKey | "all";
  onSelectSlice: (selection: {
    planName?: string;
    billingCycle?: BillingCycleKey;
  }) => void;
}

export function SubscribersByPlanCard({
  items,
  cycleItems = [],
  paidVendorItems = [],
  periodLabel,
  activeFilter,
  activeCycle,
  onSelectSlice,
}: SubscribersByPlanCardProps) {
  const [view, setView] = useState<BreakdownView>("plan_cycle");
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const activeRows = useMemo<SliceRow[]>(() => {
    if (view === "cycle") {
      return cycleItems.map((c) => ({
        key: `cycle:${c.cycle}`,
        label: c.label,
        billingCycle: c.cycle,
        count: Number(c.count) || 0,
        revenue: Number(c.revenue) || 0,
      }));
    }
    if (view === "accounts") {
      return paidVendorItems.map((v) => ({
        key: `acct:${v.plan}`,
        label: v.plan,
        planName: v.planName,
        billingCycle: v.billingCycle,
        count: Number(v.count) || 0,
        revenue: Number(v.revenue) || 0,
        subNote: `${v.activeCount} active · ${v.expiredCount} expired`,
      }));
    }
    return items.map((item) => ({
      key: `plan:${item.plan}`,
      label: item.plan,
      planName: item.planName,
      billingCycle: item.billingCycle,
      count: Number(item.count) || 0,
      revenue: Number(item.revenue) || 0,
    }));
  }, [view, items, cycleItems, paidVendorItems]);

  const totalUsers = useMemo(
    () => activeRows.reduce((acc, item) => acc + item.count, 0),
    [activeRows],
  );

  const segments = useMemo(() => {
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    const denom = totalUsers > 0 ? totalUsers : 1;

    return activeRows.reduce<
      Array<
        SliceRow & {
          pct: number;
          color: string;
          len: number;
          offset: number;
          circumference: number;
        }
      >
    >((acc, item, idx) => {
      const pct = Math.round((item.count / denom) * 1000) / 10;
      const len = (item.count / denom) * circumference;
      const prev = acc[acc.length - 1];
      const cumulative = prev ? -prev.offset + prev.len : 0;
      acc.push({
        ...item,
        pct,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
        len,
        offset: -cumulative,
        circumference,
      });
      return acc;
    }, []);
  }, [activeRows, totalUsers]);

  const hoveredItem = segments.find((s) => s.key === hoveredKey) || null;
  const centerValue = hoveredItem ? hoveredItem.count : totalUsers;
  const centerSublabel = hoveredItem
    ? hoveredItem.label
    : view === "accounts"
      ? "Paid Vendors"
      : "Subscriptions";

  const isSliceSelected = (seg: SliceRow) => {
    const cycleMatch =
      seg.billingCycle &&
      activeCycle !== "all" &&
      seg.billingCycle === activeCycle;
    const planMatch =
      seg.planName &&
      activeFilter.kind === "plan" &&
      activeFilter.planName.toLowerCase() === seg.planName.toLowerCase();

    if (view === "cycle") return Boolean(cycleMatch);
    if (seg.planName && seg.billingCycle) {
      return Boolean(planMatch && cycleMatch);
    }
    return Boolean(planMatch);
  };

  const handleRowClick = (seg: SliceRow) => {
    const cycle =
      seg.billingCycle === "monthly" ||
      seg.billingCycle === "annual" ||
      seg.billingCycle === "custom" ||
      seg.billingCycle === "free"
        ? seg.billingCycle
        : undefined;
    const planName =
      seg.planName &&
      seg.planName !== "Free / Trial" &&
      seg.planName !== "Custom"
        ? seg.planName
        : undefined;
    onSelectSlice({ planName, billingCycle: cycle });
  };

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-sky-600" />
          <h2 className="text-[15px] font-bold text-slate-900">
            Subscribers by Plan
          </h2>
          <span className="rounded-lg bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
            {view === "accounts" ? "All Accounts" : periodLabel}
          </span>
        </div>

        <div className="inline-flex rounded-xl border border-sky-100 bg-sky-50/70 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setView("plan_cycle")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              view === "plan_cycle"
                ? "bg-white text-sky-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Plan &amp; Cycle
          </button>
          <button
            type="button"
            onClick={() => setView("cycle")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              view === "cycle"
                ? "bg-white text-sky-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            By Cycle
          </button>
          <button
            type="button"
            onClick={() => setView("accounts")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              view === "accounts"
                ? "bg-white text-sky-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Paid Accounts
          </button>
        </div>
      </div>

      {segments.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <p className="text-sm font-semibold text-slate-600">
            No subscription records in{" "}
            {view === "accounts" ? "paid accounts" : periodLabel.toLowerCase()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try switching to Paid Accounts, All Time, or Last 12 Months.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#f0f9ff"
                strokeWidth="14"
              />
              {segments.map((seg) => {
                const isDimmed =
                  hoveredKey !== null && hoveredKey !== seg.key;
                return (
                  <circle
                    key={seg.key}
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredKey === seg.key ? "16" : "14"}
                    strokeDasharray={`${seg.len} ${seg.circumference}`}
                    strokeDashoffset={seg.offset}
                    opacity={isDimmed ? 0.45 : 1}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => handleRowClick(seg)}
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className="text-[22px] font-bold leading-tight tracking-tight text-slate-900">
                {centerValue.toLocaleString("en-IN")}
              </span>
              <span className="max-w-full truncate text-[11px] font-medium text-slate-500">
                {centerSublabel}
              </span>
              {hoveredItem && (
                <span className="mt-0.5 text-[10.5px] font-semibold text-sky-700">
                  ₹{hoveredItem.revenue.toLocaleString("en-IN")} (
                  {hoveredItem.pct}%)
                </span>
              )}
            </div>
          </div>

          <div className="max-h-52 w-full flex-1 space-y-1.5 overflow-y-auto pr-1">
            {segments.map((seg) => {
              const selected = isSliceSelected(seg);

              return (
                <button
                  key={seg.key}
                  type="button"
                  onMouseEnter={() => setHoveredKey(seg.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => handleRowClick(seg)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-1.5 text-left text-[12.5px] transition ${
                    selected
                      ? "bg-sky-50 ring-1 ring-sky-300"
                      : "hover:bg-sky-50/70"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="flex items-center gap-2 font-semibold text-slate-800">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate">{seg.label}</span>
                    </span>
                    {seg.subNote && (
                      <p className="pl-4.5 text-[10.5px] text-slate-400">
                        {seg.subNote}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="font-semibold text-slate-800">
                      {seg.count.toLocaleString("en-IN")}{" "}
                      <span className="font-normal text-slate-500">
                        {seg.count === 1 ? "user" : "users"}
                      </span>
                    </span>
                    <p className="text-[10.5px] font-medium text-slate-400">
                      ₹{seg.revenue.toLocaleString("en-IN")} · {seg.pct}%
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
