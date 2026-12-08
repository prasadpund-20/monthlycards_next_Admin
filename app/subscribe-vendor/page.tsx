"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Download, RefreshCw, Search } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import {
  GrantSubscriptionModal,
  PlanOption,
} from "../components/subscribe-vendor/GrantSubscriptionModal";
import {
  SubscribableVendorRow,
  SubscribeVendorTable,
} from "../components/subscribe-vendor/SubscribeVendorTable";
import {
  SortOrderSelect,
  SortOrderValue,
} from "../components/SortOrderSelect";

export default function SubscribeVendorPage() {
  const router = useRouter();

  const [vendors, setVendors] = useState<SubscribableVendorRow[]>([]);
  const [total, setTotal] = useState(0);
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [search, setSearch] = useState("");
  const [eligibility, setEligibility] = useState<"all" | "eligible" | "paid">(
    "all",
  );
  const [sortOrder, setSortOrder] = useState<SortOrderValue>("desc");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVendor, setSelectedVendor] =
    useState<SubscribableVendorRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchVendorsResult = useCallback(async (): Promise<
    | { status: "unauthorized" }
    | { status: "error"; error: string }
    | { status: "ok"; items: SubscribableVendorRow[]; total: number }
  > => {
    try {
      const res = await apiFetch(API_ENDPOINTS.vendors.subscribable, {
        params: {
          page,
          limit: pageSize,
          sortOrder,
          search: search.trim() || undefined,
        },
      });
      if (res.status === 401) return { status: "unauthorized" };
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json.data) {
        return {
          status: "error",
          error:
            (json?.error?.message as string) ||
            "Failed to load subscribable vendors.",
        };
      }
      const items = Array.isArray(json.data.items)
        ? (json.data.items as SubscribableVendorRow[])
        : [];
      return {
        status: "ok",
        items,
        total: Number(json.data.pagination?.total ?? items.length) || 0,
      };
    } catch {
      return { status: "error", error: "Unable to reach server." };
    }
  }, [page, pageSize, sortOrder, search]);

  const handleVendorsOutcome = useCallback(
    (result: Awaited<ReturnType<typeof fetchVendorsResult>>) => {
      if (result.status === "unauthorized") {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (result.status === "error") {
        setError(result.error);
      } else {
        setError(null);
        setVendors(result.items);
        setTotal(result.total);
      }
      setLoading(false);
    },
    [router],
  );

  const loadVendors = useCallback(async () => {
    const result = await fetchVendorsResult();
    handleVendorsOutcome(result);
  }, [fetchVendorsResult, handleVendorsOutcome]);

  useEffect(() => {
    let cancelled = false;
    void fetchVendorsResult().then((result) => {
      if (!cancelled) handleVendorsOutcome(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchVendorsResult, handleVendorsOutcome]);

  useEffect(() => {
    let cancelled = false;
    const loadPlans = async () => {
      try {
        const res = await apiFetch(API_ENDPOINTS.plans.list, {
          params: { country: "India", includeFree: false },
        });
        if (!res.ok || cancelled) return;
        const json = await res.json().catch(() => null);
        if (!cancelled && json?.success && Array.isArray(json.data)) {
          setPlans(json.data);
        }
      } catch {
        // Plans load lazily; error surfaced on submit if unavailable.
      }
    };
    void loadPlans();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleGrantSubscription = async (payload: {
    planId: number;
    billingCycle: "monthly" | "annual" | "custom";
    durationDays?: number;
    startFrom?: "auto" | "today";
    amount?: number;
    refNo: string;
  }) => {
    if (!selectedVendor) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch(
        API_ENDPOINTS.vendors.grantSubscription(selectedVendor.vendorId),
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
      if (res.status === 401) {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error?.message || "Failed to activate subscription.");
        return;
      }
      setSelectedVendor(null);
      setLoading(true);
      await loadVendors();
    } catch {
      setError("Unable to reach server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = async () => {
    setError(null);
    try {
      const res = await apiFetch(API_ENDPOINTS.vendors.subscribable, {
        params: {
          search: search.trim() || undefined,
          format: "csv",
        },
      });
      if (res.status === 401) {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setError("Failed to export CSV.");
        return;
      }
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "subscribe_vendors.csv";
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      setError("Failed to export CSV.");
    }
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
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-black shadow-2xs transition hover:bg-sky-50"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadVendors();
            }}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-sky-400/30 transition hover:brightness-105 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      )}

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
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[12px] font-semibold transition ${eligibility === tab.key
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
              setLoading(true);
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search vendor name, ID, phone or email..."
            className="w-full rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-3 text-[12px] font-medium text-black placeholder:text-slate-400 outline-none focus:border-sky-400"
          />
        </div>

        <SortOrderSelect
          value={sortOrder}
          onChange={(nextSort) => {
            setLoading(true);
            setSortOrder(nextSort);
            setPage(1);
          }}
        />

        <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
          <span>Show</span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e) => {
                setLoading(true);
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
        onPageChange={(nextPage) => {
          setLoading(true);
          setPage(nextPage);
        }}
        onOpenSubscribe={setSelectedVendor}
      />

      {selectedVendor && (
        <GrantSubscriptionModal
          key={selectedVendor.vendorId}
          vendor={selectedVendor}
          plans={plans}
          submitting={submitting}
          onClose={() => setSelectedVendor(null)}
          onSubmit={(payload) => void handleGrantSubscription(payload)}
        />
      )}
    </div>
  );
}
