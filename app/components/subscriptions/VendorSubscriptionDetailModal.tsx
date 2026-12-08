"use client";

import React, { useEffect, useState } from "react";
import { Crown, Mail, MapPin, Phone, X } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch } from "@/lib/api/client";
import { formatDisplayDate, VendorSubRow } from "./types";

interface VendorSubscriptionHistoryRow {
  id: number;
  amount: number;
  date: string;
  currency: string;
  subscriptionType: string;
  refNo: string;
}

interface VendorDetailPayload {
  vendor: {
    vendorId: number;
    name: string | null;
    email: string | null;
    contact: string | null;
    cityName: string | null;
    stateName: string | null;
    countryName: string | null;
    joinDate: string | null;
    status: "active" | "suspend";
  };
  planState: {
    subscriptionType: string;
    effectiveStatus: string;
    endDate: string | null;
    daysRemaining: number;
    isFree: boolean;
    isExpired: boolean;
    limits: {
      regularCustomers: number;
      eventCustomers: number;
      drivers: number;
      products: number;
    };
  };
  counts: {
    customers: number;
    drivers: number;
    cards: number;
    orders: number;
  };
  subscriptions: VendorSubscriptionHistoryRow[];
}

interface VendorSubscriptionDetailModalProps {
  vendor: VendorSubRow | null;
  onClose: () => void;
  onGrantPlan: (vendor: VendorSubRow) => void;
}

export function VendorSubscriptionDetailModal({
  vendor,
  onClose,
  onGrantPlan,
}: VendorSubscriptionDetailModalProps) {
  const [detail, setDetail] = useState<VendorDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!vendor) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await apiFetch(API_ENDPOINTS.vendors.detail(vendor.vendorId));
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !json?.success) {
          setError(json?.error?.message || "Failed to load vendor details.");
        } else {
          setDetail(json.data as VendorDetailPayload);
        }
      } catch {
        if (!cancelled) setError("Unable to reach server.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [vendor]);

  if (!vendor) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-5 py-3.5">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">
              {vendor.name || `Vendor #${vendor.vendorId}`}
            </h3>
            <p className="text-[11.5px] font-medium text-slate-500">
              Account #{vendor.vendorId} • Subscription &amp; Usage Overview
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-sky-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {loading ? (
            <div className="space-y-3">
              <div className="h-20 animate-pulse rounded-xl bg-sky-50" />
              <div className="h-28 animate-pulse rounded-xl bg-sky-50" />
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
              {error}
            </div>
          ) : detail ? (
            <>
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-sky-100 bg-sky-50/40 p-4 sm:grid-cols-2">
                <div className="space-y-1.5 text-[12.5px]">
                  {detail.vendor.contact && (
                    <p className="flex items-center gap-1.5 font-medium text-slate-700">
                      <Phone className="h-3.5 w-3.5 text-sky-600" />
                      {detail.vendor.contact}
                    </p>
                  )}
                  {detail.vendor.email && (
                    <p className="flex items-center gap-1.5 font-medium text-slate-700">
                      <Mail className="h-3.5 w-3.5 text-sky-600" />
                      {detail.vendor.email}
                    </p>
                  )}
                  <p className="flex items-center gap-1.5 font-medium text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-sky-600" />
                    {[
                      detail.vendor.cityName,
                      detail.vendor.stateName,
                      detail.vendor.countryName,
                    ]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>
                </div>

                <div className="space-y-1 text-[12.5px] sm:text-right">
                  <p className="font-semibold text-slate-900">
                    Plan: {detail.planState.subscriptionType} (
                    {detail.planState.effectiveStatus})
                  </p>
                  <p className="text-slate-600">
                    Joined: {formatDisplayDate(detail.vendor.joinDate)}
                  </p>
                  <p className="text-slate-600">
                    Expiry: {formatDisplayDate(detail.planState.endDate)}
                    {detail.planState.daysRemaining > 0
                      ? ` (${detail.planState.daysRemaining}d left)`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-sky-100 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Customers
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {detail.counts.customers.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Limit {detail.planState.limits.regularCustomers}
                  </p>
                </div>
                <div className="rounded-xl border border-sky-100 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Drivers
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {detail.counts.drivers.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Limit {detail.planState.limits.drivers}
                  </p>
                </div>
                <div className="rounded-xl border border-sky-100 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Card Entries
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {detail.counts.cards.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl border border-sky-100 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Orders
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {detail.counts.orders.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-[13px] font-bold text-slate-900">
                  Subscription Transactions ({detail.subscriptions.length})
                </h4>
                {detail.subscriptions.length === 0 ? (
                  <p className="rounded-xl border border-sky-100 bg-sky-50/30 py-6 text-center text-xs font-medium text-slate-500">
                    No subscription transactions recorded for this vendor.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-sky-100">
                    <table className="w-full border-collapse text-left text-[12.5px]">
                      <thead>
                        <tr className="border-b border-sky-100 bg-sky-50/50 text-[11px] font-bold uppercase text-slate-500">
                          <th className="px-3 py-2">Date</th>
                          <th className="px-3 py-2">Plan</th>
                          <th className="px-3 py-2">Amount</th>
                          <th className="px-3 py-2">Ref No.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sky-50">
                        {detail.subscriptions.map((sub) => (
                          <tr key={sub.id}>
                            <td className="px-3 py-2 text-slate-700">
                              {formatDisplayDate(sub.date)}
                            </td>
                            <td className="px-3 py-2 font-semibold text-slate-900">
                              {sub.subscriptionType || "—"}
                            </td>
                            <td className="px-3 py-2 font-semibold text-emerald-700">
                              {sub.currency || "INR"}{" "}
                              {Number(sub.amount || 0).toLocaleString("en-IN")}
                            </td>
                            <td className="px-3 py-2 font-mono text-[11.5px] text-slate-500">
                              {sub.refNo || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-sky-100 bg-sky-50/40 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-sky-200 bg-white px-4 py-2 text-[12.5px] font-semibold text-slate-700 hover:bg-sky-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGrantPlan(vendor);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-[12.5px] font-semibold text-white shadow-xs transition hover:bg-sky-700"
          >
            <Crown className="h-3.5 w-3.5" />
            <span>Grant / Renew Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
