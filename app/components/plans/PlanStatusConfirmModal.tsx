"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, X } from "lucide-react";
import { AdminPlanRow } from "./PlanFormModal";

interface PlanStatusConfirmModalProps {
  plan: AdminPlanRow | null;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (adminPassword: string) => Promise<void>;
}

export function PlanStatusConfirmModal({
  plan,
  submitting,
  error,
  onClose,
  onConfirm,
}: PlanStatusConfirmModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!plan) return null;

  const isSuspending = plan.isActive;
  const actionLabel = isSuspending ? "Suspend" : "Activate";
  const displayError = localError || error;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!password) {
      setLocalError("Please enter your admin password to confirm.");
      return;
    }
    await onConfirm(password);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-slate-600" />
            <h2 className="text-base font-semibold text-slate-900">
              {actionLabel} Plan — {plan.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <p className="text-sm text-slate-600">
            {isSuspending ? (
              <>
                Suspending <strong>{plan.name}</strong> (#{plan.id},{" "}
                {plan.currency}) will hide it from the mobile app. Enter your
                admin password to confirm.
              </>
            ) : (
              <>
                Activating <strong>{plan.name}</strong> (#{plan.id},{" "}
                {plan.currency}) will make it visible in the mobile app and
                Grant Subscription. Enter your admin password to confirm.
              </>
            )}
          </p>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Admin Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLocalError(null);
                }}
                placeholder="Enter admin password"
                autoFocus
                className="w-full rounded-lg border border-slate-200 py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute top-2 right-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {displayError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {displayError}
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
              className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60 ${
                isSuspending
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {submitting ? "Verifying..." : `Confirm ${actionLabel}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
