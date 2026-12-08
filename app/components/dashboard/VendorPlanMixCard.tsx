import React from "react";
import { PieChart } from "lucide-react";

export interface VendorPlanMixData {
  totalVendors: number;
  free: number;
  activePaid: number;
  expiredPaid: number;
  paidConversionPct: number;
}

export type VendorMixPeriod =
  | "all"
  | "this_month"
  | "last_month"
  | "30d"
  | "7d"
  | "today"
  | "custom";

export type VendorMixPlanFilter = "all" | "free" | "paid";

export interface VendorMixFilterState {
  period: VendorMixPeriod;
  plan: VendorMixPlanFilter;
  from: string;
  to: string;
}

export function VendorPlanMixCard({
  data,
  filter,
  onFilterChange,
  loading = false,
}: {
  data: VendorPlanMixData;
  filter?: VendorMixFilterState;
  onFilterChange?: (next: VendorMixFilterState) => void;
  loading?: boolean;
}) {
  const total = data.totalVendors || 1;
  const freePct = data.totalVendors ? Math.round((data.free / total) * 1000) / 10 : 0;
  const paidPct = data.totalVendors ? Math.round((data.activePaid / total) * 1000) / 10 : 0;
  const expPct = data.totalVendors ? Math.round((data.expiredPaid / total) * 1000) / 10 : 0;

  const circumference = 2 * Math.PI * 38;
  const freeLen = (data.free / total) * circumference;
  const paidLen = (data.activePaid / total) * circumference;
  const expLen = (data.expiredPaid / total) * circumference;

  const currentFilter: VendorMixFilterState = filter ?? {
    period: "all",
    plan: "all",
    from: "",
    to: "",
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="mb-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-sky-600" />
            <h2 className="text-[14px] font-bold text-black">Vendor Plan Mix</h2>
          </div>

          {onFilterChange && (
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Vendor plan mix period"
                value={currentFilter.period}
                onChange={(e) =>
                  onFilterChange({
                    ...currentFilter,
                    period: e.target.value as VendorMixPeriod,
                  })
                }
                disabled={loading}
                className="rounded-lg border border-sky-200 bg-sky-50/70 px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none focus:border-sky-400"
              >
                <option value="all">All Time</option>
                <option value="this_month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="30d">Last 30 Days</option>
                <option value="7d">Last 7 Days</option>
                <option value="today">Today</option>
                <option value="custom">Custom</option>
              </select>

              <select
                aria-label="Vendor plan mix type"
                value={currentFilter.plan}
                onChange={(e) =>
                  onFilterChange({
                    ...currentFilter,
                    plan: e.target.value as VendorMixPlanFilter,
                  })
                }
                disabled={loading}
                className="rounded-lg border border-sky-200 bg-sky-50/70 px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none focus:border-sky-400"
              >
                <option value="all">All Plans</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          )}
        </div>

        {onFilterChange && currentFilter.period === "custom" && (
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              aria-label="Vendor mix from date"
              value={currentFilter.from}
              onChange={(e) =>
                onFilterChange({ ...currentFilter, from: e.target.value })
              }
              className="rounded-lg border border-sky-200 bg-white px-2 py-1 text-[11px] text-slate-700 outline-none focus:border-sky-400"
            />
            <input
              type="date"
              aria-label="Vendor mix to date"
              value={currentFilter.to}
              onChange={(e) =>
                onFilterChange({ ...currentFilter, to: e.target.value })
              }
              className="rounded-lg border border-sky-200 bg-white px-2 py-1 text-[11px] text-slate-700 outline-none focus:border-sky-400"
            />
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="13"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#0284c7"
              strokeWidth="13"
              strokeDasharray={`${freeLen} ${circumference}`}
              strokeDashoffset="0"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#10b981"
              strokeWidth="13"
              strokeDasharray={`${paidLen} ${circumference}`}
              strokeDashoffset={-freeLen}
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="13"
              strokeDasharray={`${expLen} ${circumference}`}
              strokeDashoffset={-(freeLen + paidLen)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[18px] font-medium leading-tight tracking-tight text-black">
              {data.totalVendors.toLocaleString("en-IN")}
            </span>
            <span className="text-[10px] font-medium text-slate-500">
              Vendors
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-sky-600" />
              Free
            </span>
            <span className="font-semibold text-black">
              {freePct}%{" "}
              <span className="font-normal text-slate-500">
                ({data.free.toLocaleString("en-IN")})
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Paid (Active)
            </span>
            <span className="font-semibold text-black">
              {paidPct}%{" "}
              <span className="font-normal text-slate-500">
                ({data.activePaid.toLocaleString("en-IN")})
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Paid (Expired)
            </span>
            <span className="font-semibold text-black">
              {expPct}%{" "}
              <span className="font-normal text-slate-500">
                ({data.expiredPaid.toLocaleString("en-IN")})
              </span>
            </span>
          </div>
        </div>
      </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <div className="flex flex-col rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2">
            <span className="text-[11px] font-semibold text-slate-600">
              Total Paid (Till Today)
            </span>
            <span className="text-[16px] font-semibold text-emerald-700">
              {(data.activePaid + data.expiredPaid).toLocaleString("en-IN")}{" "}
              <span className="text-[11px] font-normal text-slate-500">
                (
                {data.totalVendors
                  ? Math.round(
                    ((data.activePaid + data.expiredPaid) / total) * 1000,
                  ) / 10
                  : 0}
                %)
              </span>
            </span>
          </div>

          <div className="flex flex-col rounded-xl border border-sky-100 bg-sky-50/60 px-3 py-2">
            <span className="text-[11px] font-semibold text-slate-600">
              Active Paid Conversion
            </span>
            <span className="text-[16px] font-semibold text-sky-700">
              {data.paidConversionPct}%
            </span>
          </div>
        </div>
      </div>
      );
}
