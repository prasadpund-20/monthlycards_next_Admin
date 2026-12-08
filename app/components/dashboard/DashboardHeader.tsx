"use client";

import React from "react";
import { Bell, Calendar, ChevronDown, RefreshCw } from "lucide-react";

interface DashboardHeaderProps {
  periodType: string;
  onPeriodTypeChange: (value: string) => void;
  windowDays: string;
  onWindowDaysChange: (value: string) => void;
  year: number;
  month: number;
  onYearMonthChange: (year: number, month: number) => void;
  periodLabel: string;
  loading?: boolean;
  onRefresh?: () => void;
}

const MONTH_OPTIONS = [
  { label: "Dec 2026", year: 2026, month: 12 },
  { label: "Nov 2026", year: 2026, month: 11 },
  { label: "Oct 2026", year: 2026, month: 10 },
  { label: "Jan 2026", year: 2026, month: 1 },
  { label: "Dec 2025", year: 2025, month: 12 },
];

export function DashboardHeader({
  periodType,
  onPeriodTypeChange,
  windowDays,
  onWindowDaysChange,
  year,
  month,
  onYearMonthChange,
  periodLabel,
  loading = false,
  onRefresh,
}: DashboardHeaderProps) {
  const ymValue = `${year}-${month}`;

  return (
    <div className="flex flex-col gap-2">
      {/* Top Row: Welcome back on left + Notification/Admin on right */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-sky-600">
          Welcome back, Admin 👋
        </p>

        <div className="flex items-center gap-3">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-100 bg-white text-sky-600 shadow-2xs transition hover:bg-sky-50 disabled:opacity-50"
              aria-label="Refresh dashboard"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          )}

          <button
            type="button"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-sky-100 bg-white text-slate-700 shadow-2xs transition hover:bg-sky-50"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>

          <button
            type="button"
            className="flex items-center gap-2.5 rounded-xl border border-sky-100 bg-white px-2.5 py-1.5 shadow-2xs transition hover:bg-sky-50/60"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-sm font-bold text-white">
              A
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-[13px] font-bold leading-tight text-black">
                Admin
              </span>
              <span className="block text-[11px] font-medium leading-tight text-slate-500">
                Super Admin
              </span>
            </span>
            <ChevronDown className="h-4 w-4 text-slate-500" />
          </button>
        </div>
      </div>

      {/* Dashboard Title + Filter Controls on Same Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-black sm:text-[34px]">
          Dashboard
        </h1>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <select
              value={periodType}
              onChange={(e) => onPeriodTypeChange(e.target.value)}
              className="appearance-none rounded-xl border border-sky-200/80 bg-white py-2 pl-3.5 pr-9 text-[13px] font-semibold text-black shadow-2xs outline-none transition focus:border-sky-400"
              aria-label="Period Type"
            >
              <option value="rolling">Rolling</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>

          {periodType === "rolling" && (
            <div className="relative">
              <select
                value={windowDays}
                onChange={(e) => onWindowDaysChange(e.target.value)}
                className="appearance-none rounded-xl border border-sky-200/80 bg-white py-2 pl-3.5 pr-9 text-[13px] font-semibold text-black shadow-2xs outline-none transition focus:border-sky-400"
                aria-label="Window Days"
              >
                <option value="1">Today (1 Day)</option>
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
          )}

          {periodType !== "rolling" && (
            <div className="relative">
              <select
                value={ymValue}
                onChange={(e) => {
                  const [y, m] = e.target.value.split("-").map(Number);
                  onYearMonthChange(y, m);
                }}
                className="appearance-none rounded-xl border border-sky-200/80 bg-white py-2 pl-3.5 pr-9 text-[13px] font-semibold text-black shadow-2xs outline-none transition focus:border-sky-400"
                aria-label="Month"
              >
                {MONTH_OPTIONS.map((opt) => (
                  <option
                    key={`${opt.year}-${opt.month}`}
                    value={`${opt.year}-${opt.month}`}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
          )}

          <div className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 bg-white px-3.5 py-2 text-[13px] font-semibold text-black shadow-2xs">
            <Calendar className="h-4 w-4 text-sky-600" />
            <span>{periodLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
