"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import { apiFetch } from "@/lib/api/client";
import { AdminPasswordConfirmModal } from "../components/AdminPasswordConfirmModal";
import { GeoOption, VendorFiltersBar } from "../components/vendor/VendorFiltersBar";
import { VendorSummaryStrip } from "../components/vendor/VendorSummaryStrip";
import { AdminVendorRow, VendorTable } from "../components/vendor/VendorTable";

const FALLBACK_VENDORS: AdminVendorRow[] = [
  {
    vendorId: 5109,
    name: "Prasan New",
    email: "prasad.pund@creatoactive.com",
    contact: "+919130314834",
    cityName: "Pune",
    countryName: "India",
    joinDate: "2026-12-04",
    endDate: "2027-12-04",
    subscriptionType: "Pro",
    effectiveStatus: "Pro",
    status: "active",
    customerCount: 12,
    driverCount: 1,
    cleanCollectionRevenue: 4520,
  },
  {
    vendorId: 5042,
    name: "Water King",
    email: "anjumbegam8218@gmail.com",
    contact: "+917417125230",
    cityName: "Delhi",
    countryName: "India",
    joinDate: "2026-12-04",
    endDate: "2026-12-24",
    subscriptionType: "Free",
    effectiveStatus: "Free",
    status: "active",
    customerCount: 0,
    driverCount: 0,
    cleanCollectionRevenue: 0,
  },
  {
    vendorId: 5040,
    name: "Atlas Water",
    email: "sohadshaikh248@gmail.com",
    contact: "+917383347316",
    cityName: "Mumbai",
    countryName: "India",
    joinDate: "2026-12-03",
    endDate: "2026-12-23",
    subscriptionType: "Free",
    effectiveStatus: "Free",
    status: "active",
    customerCount: 1,
    driverCount: 0,
    cleanCollectionRevenue: 750,
  },
  {
    vendorId: 5037,
    name: "Sathya Water Supply",
    email: "reswaran210@gmail.com",
    contact: "+919344689205",
    cityName: "Chennai",
    countryName: "India",
    joinDate: "2026-12-01",
    endDate: "2026-11-28",
    subscriptionType: "Pro",
    effectiveStatus: "Expired",
    status: "suspend",
    customerCount: 1,
    driverCount: 0,
    cleanCollectionRevenue: 180,
  },
];

export default function VendorPage() {
  const [vendors, setVendors] = useState<AdminVendorRow[]>(FALLBACK_VENDORS);
  const [total, setTotal] = useState<number>(FALLBACK_VENDORS.length);
  const [summary, setSummary] = useState({
    vendors: 4105,
    customers: 49730,
    activeToday: 9,
    revenueToday: 8208,
  });

  const [countries, setCountries] = useState<GeoOption[]>([]);
  const [states, setStates] = useState<GeoOption[]>([]);
  const [cities, setCities] = useState<GeoOption[]>([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "suspend">("all");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [statusTargetVendor, setStatusTargetVendor] =
    useState<AdminVendorRow | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    try {
      const url = buildApiUrl(API_ENDPOINTS.vendors.list, {
        page,
        limit: pageSize,
        search,
        countryId,
        stateId,
        cityId,
        status,
        sortOrder,
      });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json.data) {
        setVendors(json.data.items ?? []);
        setTotal(json.data.pagination?.total ?? 0);
      }
    } catch {
      // Keep fallback preview data when offline/unauthenticated.
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, countryId, stateId, cityId, status, sortOrder]);

  useEffect(() => {
    void loadVendors();
  }, [loadVendors]);

  useEffect(() => {
    const loadSummaryAndCountries = async () => {
      try {
        const [dashRes, countryRes] = await Promise.all([
          fetch(buildApiUrl(API_ENDPOINTS.dashboard.overview), {
            credentials: "include",
          }),
          fetch(buildApiUrl(API_ENDPOINTS.reference.countries)),
        ]);
        if (dashRes.ok) {
          const dashJson = await dashRes.json();
          if (dashJson?.success && dashJson.data) {
            setSummary({
              vendors: dashJson.data.lifetime?.vendors ?? 0,
              customers: dashJson.data.lifetime?.customers ?? 0,
              activeToday: dashJson.data.today?.activeVendors ?? 0,
              revenueToday: dashJson.data.today?.revenue ?? 0,
            });
          }
        }
        if (countryRes.ok) {
          const cJson = await countryRes.json();
          if (cJson?.success && Array.isArray(cJson.data)) {
            setCountries(cJson.data);
          }
        }
      } catch {
        // Ignore when offline.
      }
    };
    void loadSummaryAndCountries();
  }, []);

  const handleCountryChange = async (nextCountryId: string) => {
    setCountryId(nextCountryId);
    setStateId("");
    setCityId("");
    setStates([]);
    setCities([]);
    setPage(1);
    if (!nextCountryId) return;
    try {
      const res = await fetch(
        buildApiUrl(API_ENDPOINTS.reference.states(nextCountryId)),
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.success && Array.isArray(json.data)) setStates(json.data);
      }
    } catch {
      // Ignore.
    }
  };

  const handleStateChange = async (nextStateId: string) => {
    setStateId(nextStateId);
    setCityId("");
    setCities([]);
    setPage(1);
    if (!nextStateId) return;
    try {
      const res = await fetch(
        buildApiUrl(API_ENDPOINTS.reference.cities(nextStateId)),
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.success && Array.isArray(json.data)) setCities(json.data);
      }
    } catch {
      // Ignore.
    }
  };

  const handleConfirmVendorStatus = async (adminPassword: string) => {
    if (!statusTargetVendor) return;
    const nextStatus =
      statusTargetVendor.status === "suspend" ? "active" : "suspend";
    setTogglingId(statusTargetVendor.vendorId);
    setStatusError(null);
    try {
      const res = await apiFetch(
        API_ENDPOINTS.vendors.updateStatus(statusTargetVendor.vendorId),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus, adminPassword }),
        },
      );
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setStatusError(
          (json?.error?.message as string) ||
            "Invalid admin password or failed to update vendor status.",
        );
        return;
      }
      setVendors((prev) =>
        prev.map((row) =>
          row.vendorId === statusTargetVendor.vendorId
            ? { ...row, status: nextStatus }
            : row,
        ),
      );
      setStatusTargetVendor(null);
    } catch {
      setStatusError("Unable to reach server.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleExportCsv = async () => {
    const url = buildApiUrl(API_ENDPOINTS.vendors.list, {
      search,
      countryId,
      stateId,
      cityId,
      status,
      sortOrder,
      format: "csv",
    });
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) return;
    const blob = await res.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "vendors_export.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-black">
          Vendors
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

      <VendorSummaryStrip
        totalVendors={summary.vendors}
        totalCustomers={summary.customers}
        activeToday={summary.activeToday}
        revenueToday={summary.revenueToday}
      />

      <VendorFiltersBar
        countries={countries}
        states={states}
        cities={cities}
        countryId={countryId}
        stateId={stateId}
        cityId={cityId}
        status={status}
        sortOrder={sortOrder}
        search={search}
        pageSize={pageSize}
        onCountryChange={(v) => void handleCountryChange(v)}
        onStateChange={(v) => void handleStateChange(v)}
        onCityChange={(v) => {
          setCityId(v);
          setPage(1);
        }}
        onStatusChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        onSortOrderChange={(v) => {
          setSortOrder(v);
          setPage(1);
        }}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        onPageSizeChange={(n) => {
          setPageSize(n);
          setPage(1);
        }}
      />

      <VendorTable
        vendors={vendors}
        total={total}
        page={page}
        pageSize={pageSize}
        loading={loading}
        togglingId={togglingId}
        onPageChange={setPage}
        onToggleSuspend={(v) => {
          setStatusError(null);
          setStatusTargetVendor(v);
        }}
      />

      <AdminPasswordConfirmModal
        key={
          statusTargetVendor
            ? `vendor-status-${statusTargetVendor.vendorId}`
            : "vendor-status-none"
        }
        open={Boolean(statusTargetVendor)}
        title={
          statusTargetVendor?.status === "suspend"
            ? `Activate Vendor — ${statusTargetVendor.name}`
            : `Suspend Vendor — ${statusTargetVendor?.name ?? ""}`
        }
        description={
          statusTargetVendor?.status === "suspend" ? (
            <>
              Activating <strong>{statusTargetVendor.name}</strong> (#
              {statusTargetVendor.vendorId}) will restore their app access.
              Enter your admin password to confirm.
            </>
          ) : (
            <>
              Suspending <strong>{statusTargetVendor?.name}</strong> (#
              {statusTargetVendor?.vendorId}) will log them out and block app
              access. Enter your admin password to confirm.
            </>
          )
        }
        confirmLabel={
          statusTargetVendor?.status === "suspend"
            ? "Confirm Activate"
            : "Confirm Suspend"
        }
        isDangerOrWarn={statusTargetVendor?.status !== "suspend"}
        submitting={togglingId !== null}
        error={statusError}
        onClose={() => {
          setStatusTargetVendor(null);
          setStatusError(null);
        }}
        onConfirm={handleConfirmVendorStatus}
      />
    </div>
  );
}
