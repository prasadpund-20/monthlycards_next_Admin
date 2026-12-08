"use client";

import React, { useState } from "react";
import { ChevronDown, TrendingUp } from "lucide-react";

export interface DashboardSeriesPoint {
  key: string; // YYYY-MM
  revenue: number;
  ordersViaVendor: number;
  ordersViaCustomer: number;
  ordersTotal: number;
}

function formatMonthLabel(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const m = Number(mStr);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const label = months[m - 1] ?? ym;
  return `${label} '${(yStr || "").slice(-2)}`;
}

function formatShortRupee(val: number): string {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(0)} L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`;
  return `₹${Math.round(val)}`;
}

function formatShortCount(val: number): string {
  if (val >= 1000) return `${(val / 1000).toFixed(0)}K`;
  return `${Math.round(val)}`;
}

export function RevenueOrdersTrendCard({
  series,
}: {
  series: DashboardSeriesPoint[];
}) {
  const [range, setRange] = useState("12m");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleData =
    range === "6m" && series.length > 6 ? series.slice(-6) : series;

  const maxRevenue = Math.max(...visibleData.map((d) => d.revenue), 1);
  const maxOrders = Math.max(
    ...visibleData.map((d) =>
      Math.max(d.ordersViaVendor, d.ordersViaCustomer),
    ),
    1,
  );

  const leftTicks = [1, 0.8, 0.6, 0.4, 0.2, 0].map((f) =>
    formatShortRupee(maxRevenue * f),
  );
  const rightTicks = [1, 0.8, 0.6, 0.4, 0.2, 0].map((f) =>
    formatShortCount(maxOrders * f),
  );

  return (
    <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-sky-600" />
          <h2 className="text-[15px] font-bold text-black">
            Revenue &amp; Orders Trend
          </h2>
        </div>

        <div className="relative">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="appearance-none rounded-xl border border-sky-200/80 bg-white py-1.5 pl-3 pr-8 text-[12px] font-semibold text-black shadow-2xs outline-none transition focus:border-sky-400"
            aria-label="Trend Range"
          >
            <option value="12m">Last 12 Months</option>
            <option value="6m">Last 6 Months</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-5 text-[12px] font-medium text-slate-600">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
          Revenue (₹)
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-violet-500" />
          Orders (Via Vendor)
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" />
          Orders (Via Customer)
        </span>
      </div>

      <div className="flex items-stretch gap-3">
        <div className="flex h-52 flex-col justify-between pb-6 text-right text-[11px] font-medium text-slate-500">
          {leftTicks.map((tick, idx) => (
            <span key={idx}>{tick}</span>
          ))}
        </div>

        <div className="relative flex-1 overflow-x-auto">
          <div className="relative flex h-52 min-w-[540px] flex-col justify-end pb-6">
            <div className="pointer-events-none absolute inset-x-0 top-1 bottom-6 flex flex-col justify-between">
              {leftTicks.map((_, i) => (
                <div
                  key={i}
                  className={`w-full border-t ${
                    i === leftTicks.length - 1
                      ? "border-slate-200"
                      : "border-dashed border-sky-100"
                  }`}
                />
              ))}
            </div>

            <div className="relative z-10 grid h-full grid-flow-col auto-cols-fr items-end gap-2 px-2">
              {visibleData.map((point, idx) => {
                const revPct = Math.min(100, (point.revenue / maxRevenue) * 100);
                const vendorPct = Math.min(
                  100,
                  (point.ordersViaVendor / maxOrders) * 100,
                );
                const custPct = Math.min(
                  100,
                  (point.ordersViaCustomer / maxOrders) * 100,
                );
                const label = formatMonthLabel(point.key);

                return (
                  <div
                    key={point.key}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="group relative flex h-full flex-col items-center justify-end"
                  >
                    {hoveredIdx === idx && (
                      <div className="pointer-events-none absolute -top-2 z-20 w-44 -translate-y-full rounded-xl border border-sky-100 bg-slate-900/95 p-2.5 text-[11px] text-white shadow-lg">
                        <p className="mb-1 font-bold text-sky-300">{label}</p>
                        <p className="flex justify-between">
                          <span>Revenue:</span>
                          <span className="font-semibold">
                            ₹{point.revenue.toLocaleString("en-IN")}
                          </span>
                        </p>
                        <p className="flex justify-between">
                          <span>Via Vendor:</span>
                          <span className="font-semibold">
                            {point.ordersViaVendor.toLocaleString("en-IN")}
                          </span>
                        </p>
                        <p className="flex justify-between">
                          <span>Via Cust.:</span>
                          <span className="font-semibold">
                            {point.ordersViaCustomer.toLocaleString("en-IN")}
                          </span>
                        </p>
                      </div>
                    )}

                    <div className="flex h-full w-full items-end justify-center gap-1 px-1">
                      <div
                        style={{ height: `${revPct}%` }}
                        className="w-2.5 rounded-t-md bg-gradient-to-t from-sky-500 to-cyan-400 transition-all duration-200 group-hover:brightness-110 sm:w-3"
                      />
                      <div
                        style={{ height: `${vendorPct}%` }}
                        className="w-2.5 rounded-t-md bg-gradient-to-t from-violet-600 to-violet-400 transition-all duration-200 group-hover:brightness-110 sm:w-3"
                      />
                      <div
                        style={{ height: `${custPct}%` }}
                        className="w-2.5 rounded-t-md bg-gradient-to-t from-blue-700 to-blue-500 transition-all duration-200 group-hover:brightness-110 sm:w-3"
                      />
                    </div>

                    <span className="absolute -bottom-6 whitespace-nowrap text-[11px] font-medium text-slate-500">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex h-52 flex-col justify-between pb-6 text-left text-[11px] font-medium text-slate-500">
          {rightTicks.map((tick, idx) => (
            <span key={idx}>{tick}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
