"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronDown, Download, RefreshCw, Search } from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import {
  GrantSubscriptionModal,
  PlanOption,
} from "../components/subscribe-vendor/GrantSubscriptionModal";
import {
  SubscribableVendorRow,
  SubscribeVendorTable,
} from "../components/subscribe-vendor/SubscribeVendorTable";

const FALLBACK_PLANS: PlanOption[] = [
  { id: 2, name: "Pro", monthly: "349", annual: "3899", currency: "INR" },
];

const FALLBACK_VENDORS: SubscribableVendorRow[] = [
  {
    vendorId: 5042,
    name: "Water King",
    contact: "+917417125230",
    email: "anjumbegam8218@gmail.com",
    joinDate: "2026-12-04",
    endDate: "2027-01-24",
    subscriptionType: "Pro",
    effectiveStatus: "Pro",
    canSubscribe: false,
  },
  {
    vendorId: 5039,
    name: "Sandeep",
    contact: "+918619501196",
    email: "sainisandeep9465@gmail.com",
    joinDate: "2026-12-02",
    endDate: "2026-12-22",
    subscriptionType: "Free",
    effectiveStatus: "Free",
    canSubscribe: true,
  },
  {
    vendorId: 5037,
    name: "Sathya Water Supply",
    contact: "+919344689205",
    email: "reswaran210@gmail.com",
    joinDate: "2026-12-01",
    endDate: "2026-12-21",
    subscriptionType: "Free",
    effectiveStatus: "Free",
    canSubscribe: true,
  },
  {
    vendorId: 5035,
    name: "Prasad",
    contact: "+919130314834",
    email: "prasad.pund@creatoactive.com",
    joinDate: "2026-11-30",
    endDate: "2027-01-20",
    subscriptionType: "Pro",
    effectiveStatus: "Pro",
    canSubscribe: false,
  },
];

export default function SubscribeVendorPage() {
  const [vendors, setVendors] =
    useState<SubscribableVendorRow[]>(FALLBACK_VENDORS);
  const [total, setTotal] = useState(FALLBACK_VENDORS.length);
  const [plans, setPlans] = useState<PlanOption[]>(FALLBACK_PLANS);
  const [search, setSearch] = useState("");
  const [eligibility, setEligibility] = useState<"all" | "eligible" | "paid">(
    "all",
  );
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedVendor, setSelectedVendor] =
    useState<SubscribableVendorRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    try {
      const url = buildApiUrl(API_ENDPOINTS.vendors.subscribable, {
        page,
        limit: pageSize,
        search,
      });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json.data) {
        setVendors(json.data.items ?? []);
        setTotal(json.data.pagination?.total ?? 0);
      }
    } catch {
      // Keep preview data when offline/unauthenticated.
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search]);

  useEffect(() => {
    void loadVendors();
  }, [loadVendors]);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const res = await fetch(
          buildApiUrl(API_ENDPOINTS.plans.list, {
            country: "India",
            includeFree: false,
          }),
        );
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && Array.isArray(json.data) && json.data.length) {
          setPlans(json.data);
        }
      } catch {
        // Keep fallback plans.
      }
    };
    void loadPlans();
  }, []);

  const handleGrantSubscription = async (payload: {
    planId: number;
    billingCycle: "monthly" | "annual" | "custom";
    durationDays?: number;
    amount?: number;
    refNo: string;
  }) => {
    if (!selectedVendor) return;
    setSubmitting(true);
    try {
      const res = await fetch(
        buildApiUrl(
          API_ENDPOINTS.vendors.grantSubscription(selectedVendor.vendorId),
        ),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );
      if (res.ok) {
        setSelectedVendor(null);
        await loadVendors();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = async () => {
    const url = buildApiUrl(API_ENDPOINTS.vendors.subscribable, {
      search,
      format: "csv",
    });
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) return;
    const blob = await res.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "subscribe_vendors.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const visibleVendors = vendors.filter((v) => {
    if (eligibility === "eligible") return v.canSubscribe;
    if (eligibility === "paid") return !v.canSubscribe;
    return true;
  });

  return (
    <div className="space-y-3">
      {/* Compact Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-black">
          Subscribe Vendor
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-black shadow-2xs transition hover:bg-sky-50"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => void loadVendors()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-sky-400/30 transition hover:brightness-105 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Compact Single-Row Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-100 bg-white p-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.14)]">
        <div className="inline-flex rounded-lg border border-sky-100 bg-sky-50/50 p-0.5">
          {(
            [
              { key: "all", label: "All" },
              { key: "eligible", label: "Needs Plan" },
              { key: "paid", label: "Active Paid" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setEligibility(tab.key)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-semibold transition ${
                eligibility === tab.key
                  ? "bg-sky-600 text-white"
                  : "text-slate-600 hover:text-black"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search vendor name, ID, phone or email..."
            className="w-full rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-3 text-[12px] font-medium text-black placeholder:text-slate-400 outline-none focus:border-sky-400"
          />
        </div>

        <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
          <span>Show</span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-2.5 pr-6 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
              aria-label="Entries per page"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      </div>

      <SubscribeVendorTable
        vendors={visibleVendors}
        total={total}
        page={page}
        pageSize={pageSize}
        loading={loading}
        onPageChange={setPage}
        onOpenSubscribe={setSelectedVendor}
      />

      <GrantSubscriptionModal
        vendor={selectedVendor}
        plans={plans}
        submitting={submitting}
        onClose={() => setSelectedVendor(null)}
        onSubmit={(payload) => void handleGrantSubscription(payload)}
      />
    </div>
  );
}
