"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  Layers,
  PauseCircle,
  Plus,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";
import {
  AdminPlanFormPayload,
  AdminPlanRow,
  PlanFormModal,
} from "../components/plans/PlanFormModal";
import { PlanStatusConfirmModal } from "../components/plans/PlanStatusConfirmModal";

export default function PlansPage() {
  const router = useRouter();

  const [plans, setPlans] = useState<AdminPlanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currencyFilter, setCurrencyFilter] = useState<"all" | "INR" | "$">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspend">(
    "all",
  );
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AdminPlanRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [statusTargetPlan, setStatusTargetPlan] = useState<AdminPlanRow | null>(
    null,
  );
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const fetchPlansResult = useCallback(async (): Promise<
    | { status: "unauthorized" }
    | { status: "error"; error: string }
    | { status: "ok"; items: AdminPlanRow[] }
  > => {
    try {
      const res = await apiFetch(API_ENDPOINTS.plans.adminList);
      if (res.status === 401) return { status: "unauthorized" };
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !Array.isArray(json.data)) {
        return {
          status: "error",
          error: (json?.error?.message as string) || "Failed to load plans.",
        };
      }
      return { status: "ok", items: json.data as AdminPlanRow[] };
    } catch {
      return { status: "error", error: "Unable to reach server." };
    }
  }, []);

  const applyPlansResult = useCallback(
    (result: Awaited<ReturnType<typeof fetchPlansResult>>) => {
      if (result.status === "unauthorized") {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      if (result.status === "error") {
        setError(result.error);
      } else {
        setError(null);
        setPlans(result.items);
      }
      setLoading(false);
    },
    [router],
  );

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchPlansResult();
    applyPlansResult(result);
  }, [fetchPlansResult, applyPlansResult]);

  useEffect(() => {
    let cancelled = false;
    void fetchPlansResult().then((result) => {
      if (!cancelled) applyPlansResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchPlansResult, applyPlansResult]);

  const filteredPlans = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plans.filter((p) => {
      if (currencyFilter !== "all" && p.currency !== currencyFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.id} ${p.name} ${p.freeMonth} ${p.currency}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [plans, currencyFilter, statusFilter, search]);

  const stats = useMemo(() => {
    const active = plans.filter((p) => p.isActive).length;
    const suspended = plans.length - active;
    const assignedVendors = plans.reduce((acc, p) => acc + (p.vendorCount || 0), 0);
    return { total: plans.length, active, suspended, assignedVendors };
  }, [plans]);

  const handleSavePlan = async (payload: AdminPlanFormPayload) => {
    setSaving(true);
    setError(null);
    try {
      const url = editingPlan
        ? API_ENDPOINTS.plans.update(editingPlan.id)
        : API_ENDPOINTS.plans.create;
      const res = await apiFetch(url, {
        method: editingPlan ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError((json?.error?.message as string) || "Failed to save plan.");
        return;
      }
      setModalOpen(false);
      setEditingPlan(null);
      await loadPlans();
    } catch {
      setError("Unable to save plan.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmStatusToggle = async (adminPassword: string) => {
    if (!statusTargetPlan) return;
    const nextStatus = statusTargetPlan.isActive ? "suspend" : "active";
    setStatusSubmitting(true);
    setStatusError(null);
    try {
      const res = await apiFetch(API_ENDPOINTS.plans.update(statusTargetPlan.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, adminPassword }),
      });
      if (res.status === 401) {
        clearAdminSession();
        router.replace("/login");
        return;
      }
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setStatusError(
          (json?.error?.message as string) || "Unable to update plan status.",
        );
        return;
      }
      setStatusTargetPlan(null);
      await loadPlans();
    } catch {
      setStatusError("Unable to reach server.");
    } finally {
      setStatusSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Subscription Plans
          </h1>
          <p className="text-sm text-slate-500">
            View existing plans, create custom plans with custom pricing &amp; quotas, and control app visibility.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadPlans()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingPlan(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Create Custom Plan
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Plans</span>
            <Layers className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Plans</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {stats.active}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Suspended Plans</span>
            <PauseCircle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-700">
            {stats.suspended}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Assigned Vendors</span>
            <Users className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.assignedVendors}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search plan name or badge..."
            className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currencyFilter}
            onChange={(e) =>
              setCurrencyFilter(e.target.value as "all" | "INR" | "$")
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="all">All Currencies</option>
            <option value="INR">INR (₹)</option>
            <option value="$">USD ($)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "suspend")
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspend">Suspended</option>
          </select>
        </div>
      </div>

      {/* Plans Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Currency</th>
                <th className="px-4 py-3">Monthly</th>
                <th className="px-4 py-3">Annual</th>
                <th className="px-4 py-3">Quotas (Cust / Drv / Event / Prod)</th>
                <th className="px-4 py-3">Vendors</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                    Loading plans...
                  </td>
                </tr>
              ) : filteredPlans.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                    No plans match your filters.
                  </td>
                </tr>
              ) : (
                filteredPlans.map((plan) => {
                  const sym = plan.currency === "INR" ? "₹" : "$";
                  return (
                    <tr key={plan.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        #{plan.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {plan.name}
                        </div>
                        {plan.freeMonth && (
                          <span className="mt-0.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700">
                            {plan.freeMonth}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{plan.currency}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {sym}
                        {plan.monthly.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {sym}
                        {plan.annual.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {plan.customer} / {plan.driver} / {plan.eventCustomer} /{" "}
                        {plan.product}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700">
                        {plan.vendorCount}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            plan.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {plan.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPlan(plan);
                              setModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setStatusError(null);
                              setStatusTargetPlan(plan);
                            }}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {plan.isActive ? "Suspend" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PlanFormModal
        key={`${editingPlan?.id ?? "new"}-${modalOpen ? "open" : "closed"}`}
        open={modalOpen}
        editingPlan={editingPlan}
        submitting={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingPlan(null);
        }}
        onSubmit={handleSavePlan}
      />

      <PlanStatusConfirmModal
        key={statusTargetPlan ? `status-${statusTargetPlan.id}` : "status-none"}
        plan={statusTargetPlan}
        submitting={statusSubmitting}
        error={statusError}
        onClose={() => {
          setStatusTargetPlan(null);
          setStatusError(null);
        }}
        onConfirm={handleConfirmStatusToggle}
      />
    </div>
  );
}
