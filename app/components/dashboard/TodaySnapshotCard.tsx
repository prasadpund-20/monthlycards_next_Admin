import React from "react";
import {
  Calendar,
  Crown,
  IndianRupee,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";

export interface TodaySnapshotData {
  vendors: number;
  customers: number;
  activeVendors: number;
  activeCustomers: number;
  ordersCombined: number;
  revenue: number;
  subscriptions: number;
}

export function TodaySnapshotCard({ data }: { data: TodaySnapshotData }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-sky-600" />
          <h2 className="text-[14px] font-bold text-black">
            Today&apos;s Snapshot
          </h2>
        </div>
        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
          Today
        </span>
      </div>

      <div className="grid grid-cols-3 gap-x-3 gap-y-3.5">
        <div className="flex items-start gap-2">
          <Store className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              New Vendors
            </p>
            <p className="mt-0.5 text-[18px] font-medium leading-tight tracking-tight text-black">
              {data.vendors.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              New Customers
            </p>
            <p className="mt-0.5 text-[18px] font-medium leading-tight tracking-tight text-black">
              {data.customers.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <ShoppingCart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">Orders</p>
            <p className="mt-0.5 text-[18px] font-medium leading-tight tracking-tight text-black">
              {data.ordersCombined.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-3 ring-emerald-50" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              Active Vendors
            </p>
            <p className="mt-0.5 text-[18px] font-medium leading-tight tracking-tight text-black">
              {data.activeVendors.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-3 ring-emerald-50" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              Active Cust.
            </p>
            <p className="mt-0.5 text-[18px] font-medium leading-tight tracking-tight text-black">
              {data.activeCustomers.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Crown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              Subscriptions
            </p>
            <p className="mt-0.5 text-[18px] font-medium leading-tight tracking-tight text-black">
              {data.subscriptions.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/60 px-3.5 py-2">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700">
          <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />
          Subscription Revenue
        </span>
        <span className="text-[18px] font-medium tracking-tight text-black">
          ₹{data.revenue.toLocaleString("en-IN")}
        </span>
      </div>
    </div>
  );
}
