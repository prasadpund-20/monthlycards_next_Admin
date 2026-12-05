import React from "react";
import {
  Crown,
  Download,
  Headset,
  IndianRupee,
  Infinity as InfinityIcon,
  Layers,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";

const LIFETIME_KPIS = [
  { label: "Vendors", value: "4,892", icon: Store, iconColor: "text-sky-600" },
  {
    label: "Customers",
    value: "1,28,430",
    icon: Users,
    iconColor: "text-indigo-600",
  },
  {
    label: "Orders (Via Vendor)",
    value: "3,24,102",
    icon: ShoppingCart,
    iconColor: "text-emerald-600",
  },
  {
    label: "Orders (Via Customer)",
    value: "1,76,520",
    icon: ShoppingCart,
    iconColor: "text-amber-500",
  },
  {
    label: "Orders (Combined)",
    value: "5,00,622",
    icon: Layers,
    iconColor: "text-violet-600",
  },
  {
    label: "Revenue",
    value: "₹ 8,42,76,540",
    icon: IndianRupee,
    iconColor: "text-green-600",
  },
  {
    label: "Subscriptions",
    value: "18,320",
    icon: Crown,
    iconColor: "text-orange-500",
  },
  {
    label: "App Downloads",
    value: "2,45,870",
    icon: Download,
    iconColor: "text-sky-600",
  },
  {
    label: "Open Help Queries",
    value: "142",
    icon: Headset,
    iconColor: "text-rose-500",
  },
];

export function LifetimeKpisCard() {
  return (
    <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      <div className="flex items-center gap-2 border-b border-sky-100 bg-sky-50/70 px-5 py-3">
        <InfinityIcon className="h-5 w-5 text-sky-600" />
        <h2 className="text-[15px] font-bold text-black">
          Lifetime KPIs{" "}
          <span className="font-medium text-slate-600">(All Time)</span>
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-y-5 divide-y divide-sky-100/70 p-5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 lg:divide-x lg:divide-y-0">
        {LIFETIME_KPIS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex flex-col justify-between px-3 first:pl-0 last:pr-0"
            >
              <div className="flex items-center gap-1.5">
                <Icon className={`h-4 w-4 shrink-0 ${kpi.iconColor}`} />
                <p className="text-[11px] font-medium leading-tight text-slate-600">
                  {kpi.label}
                </p>
              </div>
              <p className="mt-2 text-[22px] font-medium leading-tight tracking-tight text-black">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
