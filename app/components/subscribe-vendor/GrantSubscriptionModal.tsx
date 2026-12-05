"use client";

import React, { useEffect, useState } from "react";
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
  } | null;
  plans: PlanOption[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    planId: number;
    billingCycle: "monthly" | "annual" | "custom";
    durationDays?: number;
    amount?: number;
    refNo: string;
  }) => void;
}

export function GrantSubscriptionModal({
  vendor,
  plans,
  submitting,
  onClose,
  onSubmit,
}: GrantSubscriptionModalProps) {
  const paidPlans = plans.filter((p) => p.name.toLowerCase() !== "free");
  const availablePlans = paidPlans.length > 0 ? paidPlans : plans;

  const [planId, setPlanId] = useState<number>(availablePlans[0]?.id ?? 2);
  const [billingCycle, setBillingCycle] = useState<
    "monthly" | "annual" | "custom"
  >("monthly");
  const [durationDays, setDurationDays] = useState("30");
  const [amount, setAmount] = useState("349");
  const [refNo, setRefNo] = useState("ADMIN_MANUAL");

  useEffect(() => {
    const selected = availablePlans.find((p) => p.id === planId);
    if (!selected) return;
    if (billingCycle === "annual") setAmount(selected.annual || "0");
    else if (billingCycle === "monthly") setAmount(selected.monthly || "0");
  }, [planId, billingCycle, availablePlans]);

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
              planId,
              billingCycle,
              durationDays:
                billingCycle === "custom" ? Number(durationDays) : undefined,
              amount: Number(amount),
              refNo: refNo.trim() || "ADMIN_MANUAL",
            });
          }}
          className="space-y-4 p-5"
        >
          <div className="rounded-xl bg-sky-50/70 px-3.5 py-2.5 text-[12px]">
            <p className="font-semibold text-black">{vendor.name}</p>
            <p className="text-slate-600">
              Current status:{" "}
              <span className="font-semibold text-sky-700">
                {vendor.effectiveStatus}
              </span>
            </p>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-semibold text-slate-700">
              Plan
            </label>
            <select
              value={planId}
              onChange={(e) => setPlanId(Number(e.target.value))}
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
                onChange={(e) =>
                  setBillingCycle(
                    e.target.value as "monthly" | "annual" | "custom",
                  )
                }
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
                onChange={(e) => setAmount(e.target.value)}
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
