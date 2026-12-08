import React from "react";
import { Layers } from "lucide-react";

export interface PlanRevenueItem {
  plan: string;
  count: number;
  revenue: number;
}

export function RevenueByPlanCard({
  items,
  totalRevenue,
}: {
  items: PlanRevenueItem[];
  totalRevenue: number;
}) {
  const denom = totalRevenue > 0 ? totalRevenue : 1;

  return (
    <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex items-center gap-2 border-b border-sky-100 bg-sky-50/70 px-4 py-3">
        <Layers className="h-4 w-4 text-sky-600" />
        <h2 className="text-[14px] font-bold text-black">Revenue by Plan</h2>
      </div>

      <div className="space-y-4 p-4">
        {items.length === 0 ? (
          <p className="py-8 text-center text-xs font-medium text-slate-500">
            No plan revenue data.
          </p>
        ) : (
          items.map((item) => {
            const pct = Math.round((item.revenue / denom) * 1000) / 10;
            return (
              <div
                key={item.plan}
                className="grid grid-cols-[88px_1fr_auto] items-center gap-3 text-[13px]"
              >
                <span className="truncate font-semibold text-slate-800">
                  {item.plan}
                </span>

                <div className="h-3.5 w-full overflow-hidden rounded-sm bg-sky-50">
                  <div
                    style={{ width: `${Math.min(100, pct)}%` }}
                    className="h-full rounded-sm bg-gradient-to-r from-sky-500 to-indigo-500"
                  />
                </div>

                <span className="whitespace-nowrap text-right text-[12px] font-semibold text-black">
                  ₹{item.revenue.toLocaleString("en-IN")}{" "}
                  <span className="font-normal text-slate-500">({pct}%)</span>
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
