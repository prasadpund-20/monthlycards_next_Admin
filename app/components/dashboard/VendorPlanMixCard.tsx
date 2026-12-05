import React from "react";
import { PieChart } from "lucide-react";

export function VendorPlanMixCard() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="mb-3 flex items-center gap-2">
        <PieChart className="h-4 w-4 text-sky-600" />
        <h2 className="text-[14px] font-bold text-black">Vendor Plan Mix</h2>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="13"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#0284c7"
              strokeWidth="13"
              strokeDasharray="148.7 238.8"
              strokeDashoffset="0"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#10b981"
              strokeWidth="13"
              strokeDasharray="76.6 238.8"
              strokeDashoffset="-148.7"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="13"
              strokeDasharray="13.5 238.8"
              strokeDashoffset="-225.3"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[18px] font-medium leading-tight tracking-tight text-black">
              4,892
            </span>
            <span className="text-[10px] font-medium text-slate-500">
              Vendors
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-sky-600" />
              Free
            </span>
            <span className="font-semibold text-black">
              62.3% <span className="font-normal text-slate-500">(3,046)</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Paid (Active)
            </span>
            <span className="font-semibold text-black">
              32.1% <span className="font-normal text-slate-500">(1,569)</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Paid (Expired)
            </span>
            <span className="font-semibold text-black">
              5.6% <span className="font-normal text-slate-500">(277)</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/60 px-3.5 py-2">
        <span className="text-[12px] font-semibold text-slate-700">
          Paid Conversion
        </span>
        <span className="text-[17px] font-semibold text-sky-700">32.1%</span>
      </div>
    </div>
  );
}
