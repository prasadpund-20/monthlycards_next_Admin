"use client";

import React, { useState } from "react";
import { ChevronDown, TrendingUp } from "lucide-react";

interface TrendPoint {
  month: string;
  revenueLakhs: number; // 0..100 (₹1.00 Cr = 100L)
  ordersViaVendorK: number; // 0..75K
  ordersViaCustomerK: number; // 0..75K
}

const TREND_DATA: TrendPoint[] = [
  { month: "Jan '24", revenueLakhs: 49, ordersViaVendorK: 15, ordersViaCustomerK: 11 },
  { month: "Feb '24", revenueLakhs: 59, ordersViaVendorK: 17, ordersViaCustomerK: 12 },
  { month: "Mar '24", revenueLakhs: 67, ordersViaVendorK: 19, ordersViaCustomerK: 13 },
  { month: "Apr '24", revenueLakhs: 62, ordersViaVendorK: 18, ordersViaCustomerK: 13 },
  { month: "May '24", revenueLakhs: 65, ordersViaVendorK: 19, ordersViaCustomerK: 14 },
  { month: "Jun '24", revenueLakhs: 73, ordersViaVendorK: 20, ordersViaCustomerK: 15 },
  { month: "Jul '24", revenueLakhs: 74, ordersViaVendorK: 20, ordersViaCustomerK: 15 },
  { month: "Aug '24", revenueLakhs: 69, ordersViaVendorK: 19, ordersViaCustomerK: 14 },
  { month: "Sep '24", revenueLakhs: 72, ordersViaVendorK: 19, ordersViaCustomerK: 14 },
  { month: "Oct '24", revenueLakhs: 73, ordersViaVendorK: 19, ordersViaCustomerK: 14 },
  { month: "Nov '24", revenueLakhs: 79, ordersViaVendorK: 20, ordersViaCustomerK: 15 },
  { month: "Dec '24", revenueLakhs: 83, ordersViaVendorK: 21, ordersViaCustomerK: 16 },
];

const LEFT_TICKS = ["₹1.00 Cr", "₹80 L", "₹60 L", "₹40 L", "₹20 L", "₹0"];
const RIGHT_TICKS = ["75K", "60K", "45K", "30K", "15K", "0"];

export function RevenueOrdersTrendCard() {
  const [range, setRange] = useState("12m");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleData = range === "6m" ? TREND_DATA.slice(6) : TREND_DATA;

  return (
    <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      {/* Header + Range Select */}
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

      {/* Legend */}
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

      {/* Chart Area */}
      <div className="flex items-stretch gap-3">
        {/* Left Y-Axis */}
        <div className="flex h-52 flex-col justify-between pb-6 text-right text-[11px] font-medium text-slate-500">
          {LEFT_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        {/* Plot Grid & Bars */}
        <div className="relative flex-1 overflow-x-auto">
          <div className="relative flex h-52 min-w-[540px] flex-col justify-end pb-6">
            {/* Horizontal Grid Lines */}
            <div className="pointer-events-none absolute inset-x-0 top-1 bottom-6 flex flex-col justify-between">
              {LEFT_TICKS.map((tick, i) => (
                <div
                  key={tick}
                  className={`w-full border-t ${
                    i === LEFT_TICKS.length - 1
                      ? "border-slate-200"
                      : "border-dashed border-sky-100"
                  }`}
                />
              ))}
            </div>

            {/* Grouped Bars */}
            <div className="relative z-10 grid h-full grid-flow-col auto-cols-fr items-end gap-2 px-2">
              {visibleData.map((point, idx) => {
                const revPct = Math.min(100, (point.revenueLakhs / 100) * 100);
                const vendorPct = Math.min(
                  100,
                  (point.ordersViaVendorK / 75) * 100,
                );
                const custPct = Math.min(
                  100,
                  (point.ordersViaCustomerK / 75) * 100,
                );

                return (
                  <div
                    key={point.month}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="group relative flex h-full flex-col items-center justify-end"
                  >
                    {/* Tooltip */}
                    {hoveredIdx === idx && (
                      <div className="pointer-events-none absolute -top-2 z-20 w-40 -translate-y-full rounded-xl border border-sky-100 bg-slate-900/95 p-2.5 text-[11px] text-white shadow-lg">
                        <p className="mb-1 font-bold text-sky-300">
                          {point.month}
                        </p>
                        <p className="flex justify-between">
                          <span>Revenue:</span>
                          <span className="font-semibold">
                            ₹{point.revenueLakhs} L
                          </span>
                        </p>
                        <p className="flex justify-between">
                          <span>Via Vendor:</span>
                          <span className="font-semibold">
                            {point.ordersViaVendorK}K
                          </span>
                        </p>
                        <p className="flex justify-between">
                          <span>Via Cust.:</span>
                          <span className="font-semibold">
                            {point.ordersViaCustomerK}K
                          </span>
                        </p>
                      </div>
                    )}

                    {/* 3 Bars */}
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

                    {/* X-Axis Month Label */}
                    <span className="absolute -bottom-6 whitespace-nowrap text-[11px] font-medium text-slate-500">
                      {point.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Y-Axis */}
        <div className="flex h-52 flex-col justify-between pb-6 text-left text-[11px] font-medium text-slate-500">
          {RIGHT_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
