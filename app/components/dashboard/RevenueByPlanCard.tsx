import React from "react";
import { Layers } from "lucide-react";

const PLAN_REVENUE = [
  { plan: "Pro", amount: "₹6,52,45,320", pct: 77.6 },
  { plan: "Supreme", amount: "₹1,45,32,120", pct: 17.2 },
  { plan: "Other Plans", amount: "₹45,56,540", pct: 5.2 },
];

export function RevenueByPlanCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex items-center gap-2 border-b border-sky-100 bg-sky-50/70 px-4 py-3">
        <Layers className="h-4 w-4 text-sky-600" />
        <h2 className="text-[14px] font-bold text-black">Revenue by Plan</h2>
      </div>

      <div className="space-y-4 p-4">
        {PLAN_REVENUE.map((item) => (
          <div
            key={item.plan}
            className="grid grid-cols-[88px_1fr_auto] items-center gap-3 text-[13px]"
          >
            <span className="truncate font-semibold text-slate-800">
              {item.plan}
            </span>

            <div className="h-3.5 w-full overflow-hidden rounded-sm bg-sky-50">
              <div
                style={{ width: `${item.pct}%` }}
                className="h-full rounded-sm bg-gradient-to-r from-sky-500 to-indigo-500"
              />
            </div>

            <span className="whitespace-nowrap text-right text-[12px] font-semibold text-black">
              {item.amount}{" "}
              <span className="font-normal text-slate-500">({item.pct}%)</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
