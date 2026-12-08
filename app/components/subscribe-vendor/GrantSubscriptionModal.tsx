"use client";

import React, { useMemo, useState } from "react";
import { Crown, X } from "lucide-react";

export interface PlanOption {
  id: number;
  name: string;
  monthly: string;
  annual: string;
  currency: string;
}

interface GrantSubscriptionModalProps {
  vendor: {
    vendorId: number;
    name: string;
    effectiveStatus: string;
    endDate?: string | null;
  } | null;
  plans: PlanOption[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    planId: number;
    billingCycle: "monthly" | "annual" | "custom";
    durationDays?: number;
    startFrom?: "auto" | "today";
    amount?: number;
    refNo: string;
  }) => void;
}

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function addMonthsIso(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + months, d)).toISOString().slice(0, 10);
}

function addYearsIso(iso: string, years: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y + years, m - 1, d)).toISOString().slice(0, 10);
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split("-").map(Number);
  const [y2, m2, d2] = toIso.split("-").map(Number);
  return Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000,
  );
}

export function GrantSubscriptionModal({
  vendor,
  plans,
  submitting,
  onClose,
  onSubmit,
}: GrantSubscriptionModalProps) {
  const availablePlans = useMemo(() => {
    const paidPlans = plans.filter((p) => p.name.toLowerCase() !== "free");
    return paidPlans.length > 0 ? paidPlans : plans;
  }, [plans]);

  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [billingCycle, setBillingCycle] = useState<
    "monthly" | "annual" | "custom"
  >("monthly");
  const [durationDays, setDurationDays] = useState("30");
  const [startFrom, setStartFrom] = useState<"auto" | "today">("auto");
  const [customAmount, setCustomAmount] = useState<string | null>(null);
  const [refNo, setRefNo] = useState("ADMIN_MANUAL");

  const todayIso = useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    [],
  );

  const validExistingEnd =
    vendor?.endDate && /^\d{4}-\d{2}-\d{2}$/.test(vendor.endDate)
      ? vendor.endDate
      : null;
  const hasFutureExpiry = Boolean(validExistingEnd && validExistingEnd > todayIso);
  const carriedDays =
    hasFutureExpiry && validExistingEnd
      ? diffDaysIso(todayIso, validExistingEnd)
      : 0;
  const effectiveBaseDate =
    startFrom === "auto" && hasFutureExpiry && validExistingEnd
      ? validExistingEnd
      : todayIso;
  const previewEndDate =
    billingCycle === "custom"
      ? addDaysIso(effectiveBaseDate, Math.max(1, Number(durationDays) || 1))
      : billingCycle === "annual"
        ? addYearsIso(effectiveBaseDate, 1)
        : addMonthsIso(effectiveBaseDate, 1);

  const resolvedPlanId = useMemo(() => {
    if (
      selectedPlanId !== null &&
      availablePlans.some((p) => p.id === selectedPlanId)
    ) {
      return selectedPlanId;
    }
    return availablePlans[0]?.id ?? 2;
  }, [selectedPlanId, availablePlans]);

  const selectedPlan = useMemo(
    () => availablePlans.find((p) => p.id === resolvedPlanId) ?? null,
    [availablePlans, resolvedPlanId],
  );

  const defaultPlanAmount =
    billingCycle === "annual"
      ? selectedPlan?.annual || "0"
      : selectedPlan?.monthly || "349";
  const amount = customAmount ?? defaultPlanAmount;

  if (!vendor) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-sky-600" />
            <h3 className="text-[15px] font-bold text-black">
              Activate Plan — #{vendor.vendorId}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-sky-100 hover:text-black"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({
              planId: resolvedPlanId,
              billingCycle,
              durationDays:
                billingCycle === "custom" ? Number(durationDays) : undefined,
              startFrom,
              amount: Number(amount),
              refNo: refNo.trim() || "ADMIN_MANUAL",
            });
          }}
          className="space-y-4 p-5"
        >
          <div className="rounded-xl bg-sky-50/70 px-3.5 py-2.5 text-[12px] space-y-1">
            <p className="font-semibold text-black">{vendor.name}</p>
            <p className="text-slate-600">
              Current status:{" "}
              <span className="font-semibold text-sky-700">
                {vendor.effectiveStatus}
              </span>
              {validExistingEnd ? ` · Ends ${validExistingEnd}` : ""}
              {carriedDays > 0 ? ` (${carriedDays}d left)` : ""}
            </p>
            <p className="text-emerald-700 font-semibold">
              New expiry: {previewEndDate}
              {startFrom === "auto" && carriedDays > 0
                ? ` (keeps +${carriedDays} remaining days)`
                : ""}
            </p>
          </div>

          {hasFutureExpiry && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-sky-100 bg-sky-50/40 px-3 py-2 text-[12px] font-medium text-slate-700">
              <input
                type="checkbox"
                checked={startFrom === "auto"}
                onChange={(e) =>
                  setStartFrom(e.target.checked ? "auto" : "today")
                }
                className="h-4 w-4 accent-sky-600"
              />
              <span>
                Carry over remaining {carriedDays} days (stack from{" "}
                {validExistingEnd})
              </span>
            </label>
          )}

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-700">
              Plan
            </label>
            <select
              value={resolvedPlanId}
              onChange={(e) => {
                setSelectedPlanId(Number(e.target.value));
                setCustomAmount(null);
              }}
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-[13px] font-semibold text-black outline-none focus:border-sky-400"
            >
              {availablePlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.currency} {p.monthly}/mo · {p.annual}/yr)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                Billing Cycle
              </label>
              <select
                value={billingCycle}
                onChange={(e) => {
                  setBillingCycle(
                    e.target.value as "monthly" | "annual" | "custom",
                  );
                  setCustomAmount(null);
                }}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-[13px] font-semibold text-black outline-none focus:border-sky-400"
              >
                <option value="monthly">Monthly</option>
                <option value="annual">Annual</option>
                <option value="custom">Custom Days</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                Amount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-[13px] font-semibold text-black outline-none focus:border-sky-400"
              />
            </div>
          </div>

          {billingCycle === "custom" && (
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                Duration (Days)
              </label>
              <input
                type="number"
                min={1}
                max={3650}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-[13px] font-semibold text-black outline-none focus:border-sky-400"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-700">
              Reference No.
            </label>
            <input
              type="text"
              value={refNo}
              onChange={(e) => setRefNo(e.target.value)}
              placeholder="ADMIN_MANUAL / UTR / Receipt"
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-[13px] font-medium text-black outline-none focus:border-sky-400"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-sky-200 px-4 py-2 text-[13px] font-semibold text-slate-700 hover:bg-sky-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-4 py-2 text-[13px] font-semibold text-white shadow-sm shadow-sky-400/30 hover:brightness-105 disabled:opacity-50"
            >
              {submitting ? "Activating..." : "Activate Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
