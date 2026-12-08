"use client";

import React, { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import { SubscriptionTrendPoint } from "./types";

type TrendMetric = "revenue" | "subscribers";

function formatYAxisValue(val: number, metric: TrendMetric): string {
  if (metric === "revenue") {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${Math.round(val / 1000)}K`;
    return `₹${Math.round(val)}`;
  }
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
  return `${Math.round(val)}`;
}

interface SubscriptionTrendCardProps {
  trend: SubscriptionTrendPoint[] | undefined;
  periodLabel: string;
}

export function SubscriptionTrendCard({
  trend,
  periodLabel,
}: SubscriptionTrendCardProps) {
  const [metric, setMetric] = useState<TrendMetric>("revenue");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const points = useMemo(() => trend ?? [], [trend]);

  const maxValue = useMemo(() => {
    if (!points.length) return 1;
    return Math.max(
      ...points.map((p) => (metric === "revenue" ? p.revenue : p.subscribers)),
      1,
    );
  }, [points, metric]);

  const periodTotal = useMemo(
    () =>
      points.reduce(
        (acc, p) => acc + (metric === "revenue" ? p.revenue : p.subscribers),
        0,
      ),
    [points, metric],
  );

  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) =>
    formatYAxisValue(maxValue * f, metric),
  );

  // Space out X-axis labels cleanly based on number of bars
  const labelStep =
    points.length > 45 ? 10 : points.length > 18 ? 3 : points.length > 10 ? 2 : 1;

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-sky-600" />
            <h2 className="text-[15px] font-bold text-slate-900">
              {metric === "revenue" ? "Revenue Trend" : "Subscribers Trend"}
            </h2>
          </div>
          <p className="mt-0.5 text-[12px] font-medium text-slate-500">
            {metric === "revenue"
              ? `Subscription revenue over ${periodLabel.toLowerCase()}`
              : `Subscription signups & renewals over ${periodLabel.toLowerCase()}`}{" "}
            {points.length > 0 && (
              <span className="font-semibold text-sky-700">
                •{" "}
                {metric === "revenue"
                  ? `₹${Math.round(periodTotal).toLocaleString("en-IN")}`
                  : `${periodTotal.toLocaleString("en-IN")} total`}
              </span>
            )}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-sky-100 bg-sky-50/70 p-1">
          <button
            type="button"
            onClick={() => setMetric("revenue")}
            className={`cursor-pointer rounded-lg px-3 py-1 text-[12px] font-semibold transition ${
              metric === "revenue"
                ? "bg-white text-sky-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMetric("subscribers")}
            className={`cursor-pointer rounded-lg px-3 py-1 text-[12px] font-semibold transition ${
              metric === "subscribers"
                ? "bg-white text-sky-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Subscribers
          </button>
        </div>
      </div>

      {trend === undefined ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-sky-200 bg-sky-50/40 px-4 text-center">
          <div>
            <p className="text-sm font-semibold text-slate-700">
              Trend series not returned by connected API
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Ensure the backend includes the updated{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-sky-700">
                GET /admin/analytics/revenue?period={"{period}"}
              </code>{" "}
              response.
            </p>
          </div>
        </div>
      ) : points.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-sky-100 bg-sky-50/30 text-sm font-medium text-slate-500">
          No subscription activity recorded for this period.
        </div>
      ) : (
        <div className="flex items-stretch gap-3">
          <div className="flex h-48 flex-col justify-between pb-6 text-right text-[11px] font-medium text-slate-500">
            {ticks.map((tick, idx) => (
              <span key={idx}>{tick}</span>
            ))}
          </div>

          <div className="relative flex-1 overflow-x-auto">
            <div className="relative flex h-48 min-w-[420px] flex-col justify-end pb-6">
              <div className="pointer-events-none absolute inset-x-0 top-1 bottom-6 flex flex-col justify-between">
                {ticks.map((_, i) => (
                  <div
                    key={i}
                    className={`w-full border-t ${
                      i === ticks.length - 1
                        ? "border-slate-200"
                        : "border-dashed border-sky-100"
                    }`}
                  />
                ))}
              </div>

              <div className="relative z-10 grid h-full grid-flow-col auto-cols-fr items-end gap-1 px-1">
                {points.map((point, idx) => {
                  const val =
                    metric === "revenue" ? point.revenue : point.subscribers;
                  const pct = val > 0 ? Math.max(4, Math.min(100, (val / maxValue) * 100)) : 0;
                  const showLabel =
                    idx === 0 ||
                    idx === points.length - 1 ||
                    idx % labelStep === 0;

                  return (
                    <div
                      key={point.key}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="group relative flex h-full flex-col items-center justify-end"
                    >
                      {hoveredIdx === idx && (
                        <div className="pointer-events-none absolute -top-2 z-20 w-40 -translate-y-full rounded-xl border border-sky-100 bg-slate-900/95 p-2.5 text-[11px] text-white shadow-lg">
                          <p className="mb-1 font-bold text-sky-300">
                            {point.label}
                          </p>
                          <p className="flex justify-between gap-2">
                            <span>Revenue:</span>
                            <span className="font-semibold">
                              ₹{point.revenue.toLocaleString("en-IN")}
                            </span>
                          </p>
                          <p className="flex justify-between gap-2">
                            <span>Subscribers:</span>
                            <span className="font-semibold">
                              {point.subscribers.toLocaleString("en-IN")}
                            </span>
                          </p>
                        </div>
                      )}

                      <div className="flex h-full w-full items-end justify-center px-0.5">
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full max-w-[18px] rounded-t-md transition-all duration-200 group-hover:brightness-110 ${
                            metric === "revenue"
                              ? "bg-gradient-to-t from-sky-600 to-cyan-400"
                              : "bg-gradient-to-t from-indigo-600 to-sky-400"
                          }`}
                        />
                      </div>

                      {showLabel && (
                        <span className="absolute -bottom-6 whitespace-nowrap text-[10.5px] font-medium text-slate-500">
                          {point.label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
