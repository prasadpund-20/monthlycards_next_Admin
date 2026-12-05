import React from "react";
import { Award, Layers, MousePointerClick } from "lucide-react";

interface LinkAnalyticsSummaryProps {
  totalVisits: number;
  uniqueFeatures: number;
  topFeatureName: string;
  topFeatureVisits: number;
}

export function LinkAnalyticsSummary({
  totalVisits,
  uniqueFeatures,
  topFeatureName,
  topFeatureVisits,
}: LinkAnalyticsSummaryProps) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
        <div className="flex items-center gap-2">
          <MousePointerClick className="h-4 w-4 text-sky-600" />
          <p className="text-[12px] font-medium text-slate-600">Total Visits</p>
        </div>
        <p className="mt-2 text-[22px] font-medium leading-tight tracking-tight text-black">
          {totalVisits.toLocaleString("en-IN")}
        </p>
      </div>

      <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-indigo-600" />
          <p className="text-[12px] font-medium text-slate-600">
            Tracked Features
          </p>
        </div>
        <p className="mt-2 text-[22px] font-medium leading-tight tracking-tight text-black">
          {uniqueFeatures.toLocaleString("en-IN")}
        </p>
      </div>

      <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)]">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-emerald-600" />
          <p className="text-[12px] font-medium text-slate-600">Top Feature</p>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <p className="truncate text-[18px] font-semibold leading-tight text-black">
            {topFeatureName || "—"}
          </p>
          <span className="shrink-0 text-[13px] font-medium text-sky-700">
            {topFeatureVisits.toLocaleString("en-IN")} visits
          </span>
        </div>
      </div>
    </section>
  );
}
