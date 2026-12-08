import React from "react";
import { MapPin } from "lucide-react";

export interface TopCityItem {
  city: string;
  vendorsCount: number;
}

export function TopCitiesCard({ items }: { items: TopCityItem[] }) {
  const maxCount = Math.max(...items.map((c) => c.vendorsCount), 1);

  return (
    <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex items-center gap-2 border-b border-sky-100 bg-sky-50/70 px-4 py-3">
        <MapPin className="h-4 w-4 text-sky-600" />
        <h2 className="text-[14px] font-bold text-black">
          Top Cities <span className="font-medium text-slate-600">(Vendors)</span>
        </h2>
      </div>

      <div className="space-y-3 p-4">
        {items.slice(0, 5).map((item, index) => {
          const widthPct = Math.round((item.vendorsCount / maxCount) * 100);
          return (
            <div
              key={item.city}
              className="grid grid-cols-[100px_1fr_52px] items-center gap-3 text-[13px]"
            >
              <span className="truncate font-medium text-slate-800">
                <span className="mr-1.5 text-slate-400">{index + 1}.</span>
                {item.city}
              </span>

              <div className="h-3 w-full overflow-hidden rounded-sm bg-sky-50">
                <div
                  style={{ width: `${widthPct}%` }}
                  className="h-full rounded-sm bg-gradient-to-r from-sky-500 to-cyan-400"
                />
              </div>

              <span className="text-right text-[13px] font-semibold text-black">
                {item.vendorsCount.toLocaleString("en-IN")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
