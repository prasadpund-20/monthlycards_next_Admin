import React from "react";
import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";

export interface ExpiringVendorItem {
  vendorId: number;
  name: string;
  plan: string;
  expiresIn: string;
}

export function ExpiringSoonCard({ items }: { items: ExpiringVendorItem[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-orange-500" />
          <h2 className="text-[14px] font-bold text-black">
            Expiring Soon <span className="font-medium text-slate-600">(Top 5)</span>
          </h2>
        </div>

        <Link
          href="/subscribe-vendor"
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-sky-600 transition hover:text-sky-700"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-sky-50 px-4 py-2">
        {items.length === 0 ? (
          <p className="py-8 text-center text-xs font-medium text-slate-500">
            No plans expiring soon.
          </p>
        ) : (
          items.slice(0, 5).map((vendor, index) => (
            <div
              key={vendor.vendorId}
              className="grid grid-cols-[20px_1.3fr_0.9fr_auto] items-center gap-2 py-2.5 text-[13px]"
            >
              <span className="font-medium text-slate-400">{index + 1}.</span>
              <span className="truncate font-semibold text-black">
                {vendor.name}
              </span>
              <span className="truncate text-[12px] font-medium text-slate-600">
                {vendor.plan}
              </span>
              <span className="whitespace-nowrap text-[12px] font-medium text-amber-600">
                {vendor.expiresIn}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
