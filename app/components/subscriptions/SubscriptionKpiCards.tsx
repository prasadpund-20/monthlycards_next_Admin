"use client";

import React from "react";
import { CheckCircle2, Clock, Layers, Users } from "lucide-react";
import { SubscriptionFilter, VendorMix } from "./types";

interface SubscriptionKpiCardsProps {
  vendorMix: VendorMix;
  activeFilter: SubscriptionFilter;
  onSelectFilter: (filter: SubscriptionFilter) => void;
}

export function SubscriptionKpiCards({
  vendorMix,
  activeFilter,
  onSelectFilter,
}: SubscriptionKpiCardsProps) {
  const total = vendorMix.totalVendors || 1;
  const freePct = Math.round((vendorMix.free / total) * 1000) / 10;
  const paidPct = Math.round((vendorMix.activePaid / total) * 1000) / 10;
  const expiredPct = Math.round((vendorMix.expiredPaid / total) * 1000) / 10;

  const isAll = activeFilter.kind === "all";
  const isFree =
    activeFilter.kind === "status" && activeFilter.status === "free";
  const isPaid =
    activeFilter.kind === "status" && activeFilter.status === "paid_active";
  const isExpired =
    activeFilter.kind === "status" && activeFilter.status === "expired";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <button
        type="button"
        onClick={() => onSelectFilter({ kind: "all" })}
        className={`relative overflow-hidden cursor-pointer rounded-2xl border bg-white p-5 text-left shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)] transition ${
          isAll
            ? "border-sky-500 ring-2 ring-sky-500/20"
            : "border-sky-100 hover:border-sky-300"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Users className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-slate-600">
                Total Accounts
              </span>
            </div>
            <div className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-slate-900">
              {vendorMix.totalVendors.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-slate-500">
              All registered vendors
            </div>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() =>
          onSelectFilter(
            isFree ? { kind: "all" } : { kind: "status", status: "free" },
          )
        }
        className={`relative overflow-hidden cursor-pointer rounded-2xl border bg-white p-5 text-left shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)] transition ${
          isFree
            ? "border-sky-500 ring-2 ring-sky-500/20"
            : "border-sky-100 hover:border-sky-300"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Layers className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-slate-600">
                Free Plan
              </span>
              <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700">
                {freePct}%
              </span>
            </div>
            <div className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-sky-700">
              {vendorMix.free.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-slate-500">
              Users on free plan
            </div>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() =>
          onSelectFilter(
            isPaid ? { kind: "all" } : { kind: "status", status: "paid_active" },
          )
        }
        className={`relative overflow-hidden cursor-pointer rounded-2xl border bg-white p-5 text-left shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)] transition ${
          isPaid
            ? "border-emerald-500 ring-2 ring-emerald-500/20"
            : "border-sky-100 hover:border-emerald-300"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-slate-600">
                Paid Plan (Active)
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                {paidPct}%
              </span>
            </div>
            <div className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-emerald-600">
              {vendorMix.activePaid.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-slate-500">
              Conversion {vendorMix.paidConversionPct}%
            </div>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() =>
          onSelectFilter(
            isExpired ? { kind: "all" } : { kind: "status", status: "expired" },
          )
        }
        className={`relative overflow-hidden cursor-pointer rounded-2xl border bg-white p-5 text-left shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)] transition ${
          isExpired
            ? "border-amber-500 ring-2 ring-amber-500/20"
            : "border-sky-100 hover:border-amber-300"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-slate-600">
                Paid (Expired)
              </span>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                {expiredPct}%
              </span>
            </div>
            <div className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-amber-600">
              {vendorMix.expiredPaid.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-slate-500">
              Need renewal
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
