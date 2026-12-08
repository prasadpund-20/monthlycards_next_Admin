"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

export interface AdminPlanRow {
  id: number;
  name: string;
  currency: "INR" | "$" | string;
  monthly: number;
  annual: number;
  customer: number;
  driver: number;
  eventCustomer: number;
  product: string;
  freeMonth: string;
  status: "active" | "suspend";
  isActive: boolean;
  vendorCount: number;
}

export interface AdminPlanFormPayload {
  name: string;
  currency: "INR" | "$";
  monthly: number;
  annual: number;
  customer: number;
  driver: number;
  eventCustomer: number;
  product: string;
  freeMonth: string;
  status: "active" | "suspend";
  adminPassword?: string;
}

interface PlanFormModalProps {
  open: boolean;
  editingPlan: AdminPlanRow | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: AdminPlanFormPayload) => Promise<void>;
}

export function PlanFormModal({
  open,
  editingPlan,
  submitting,
  onClose,
  onSubmit,
}: PlanFormModalProps) {
  const [name, setName] = useState(editingPlan?.name ?? "");
  const [currency, setCurrency] = useState<"INR" | "$">(
    editingPlan?.currency === "$" ? "$" : "INR",
  );
  const [monthly, setMonthly] = useState(
    editingPlan ? String(editingPlan.monthly) : "499",
  );
  const [annual, setAnnual] = useState(
    editingPlan ? String(editingPlan.annual) : "4999",
  );
  const [customer, setCustomer] = useState(
    editingPlan ? String(editingPlan.customer) : "250",
  );
  const [driver, setDriver] = useState(
    editingPlan ? String(editingPlan.driver) : "10",
  );
  const [eventCustomer, setEventCustomer] = useState(
    editingPlan ? String(editingPlan.eventCustomer) : "50",
  );
  const [product, setProduct] = useState(editingPlan?.product || "Unlimited");
  const [freeMonth, setFreeMonth] = useState(
    editingPlan ? editingPlan.freeMonth || "" : "1 Month Free",
  );
  const [status, setStatus] = useState<"active" | "suspend">(
    editingPlan?.status === "suspend" ? "suspend" : "active",
  );
  const [adminPassword, setAdminPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const statusChanged = Boolean(editingPlan && status !== editingPlan.status);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Plan name is required.");
      return;
    }

    const monthlyNum = Number(monthly);
    const annualNum = Number(annual);
    const customerNum = Number(customer);
    const driverNum = Number(driver);
    const eventNum = Number(eventCustomer);

    if (
      !Number.isFinite(monthlyNum) ||
      monthlyNum < 0 ||
      !Number.isFinite(annualNum) ||
      annualNum < 0
    ) {
      setFormError("Enter valid non-negative prices.");
      return;
    }
    if (
      !Number.isInteger(customerNum) ||
      customerNum < 0 ||
      !Number.isInteger(driverNum) ||
      driverNum < 0 ||
      !Number.isInteger(eventNum) ||
      eventNum < 0
    ) {
      setFormError("Customer, driver, and event limits must be whole numbers.");
      return;
    }
    if (statusChanged && !adminPassword) {
      setFormError("Admin password is required to change plan status.");
      return;
    }

    await onSubmit({
      name: name.trim(),
      currency,
      monthly: monthlyNum,
      annual: annualNum,
      customer: customerNum,
      driver: driverNum,
      eventCustomer: eventNum,
      product: product.trim() || "Unlimited",
      freeMonth: freeMonth.trim(),
      status,
      ...(statusChanged ? { adminPassword } : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {editingPlan ? `Edit Plan — ${editingPlan.name}` : "Create Custom Plan"}
            </h2>
            <p className="text-xs text-slate-500">
              Configure pricing, customer/driver quotas, and visibility.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Plan Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Starter / Custom Pro"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value === "$" ? "$" : "INR")}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="INR">INR (₹)</option>
                <option value="$">USD ($)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Monthly Price ({currency === "INR" ? "₹" : "$"})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={monthly}
                onChange={(e) => setMonthly(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Annual Price ({currency === "INR" ? "₹" : "$"})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={annual}
                onChange={(e) => setAnnual(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Regular Customer Limit
              </label>
              <input
                type="number"
                min="0"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Driver Limit
              </label>
              <input
                type="number"
                min="0"
                value={driver}
                onChange={(e) => setDriver(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Event Customer Limit
              </label>
              <input
                type="number"
                min="0"
                value={eventCustomer}
                onChange={(e) => setEventCustomer(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Product Limit
              </label>
              <input
                type="text"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="Unlimited or 2, 10..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Offer / Badge Label
              </label>
              <input
                type="text"
                value={freeMonth}
                onChange={(e) => setFreeMonth(e.target.value)}
                placeholder="e.g. 2 Month Free"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value === "suspend" ? "suspend" : "active")
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="active">Active (Visible in App & Grant)</option>
                <option value="suspend">Suspended (Hidden from App)</option>
              </select>
            </div>
          </div>

          {statusChanged && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Admin Password (Required to Change Status)
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          )}

          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : editingPlan
                  ? "Save Changes"
                  : "Create Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
