import React from "react";
import { Activity, IndianRupee, Store, Users } from "lucide-react";

interface VendorSummaryStripProps {
  totalVendors: number;
  totalCustomers: number;
  activeToday: number;
  revenueToday: number;
}

export function VendorSummaryStrip({
  totalVendors,
  totalCustomers,
  activeToday,
  revenueToday,
}: VendorSummaryStripProps) {
  const cards = [
    {
      label: "Vendors",
      value: totalVendors.toLocaleString("en-IN"),
      icon: Store,
      iconColor: "text-sky-600",
    },
    {
      label: "Customers",
      value: totalCustomers.toLocaleString("en-IN"),
      icon: Users,
      iconColor: "text-indigo-600",
    },
    {
      label: "Today (Active)",
      value: activeToday.toLocaleString("en-IN"),
      icon: Activity,
      iconColor: "text-emerald-600",
    },
    {
      label: "Revenue Today",
      value: `₹${revenueToday.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      iconColor: "text-amber-500",
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="flex items-center justify-between rounded-xl border border-sky-100 bg-white px-3.5 py-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.16)]"
          >
            <div className="flex items-center gap-2">
              <Icon className={`h-4 w-4 shrink-0 ${card.iconColor}`} />
              <span className="text-[12px] font-medium text-slate-600">
                {card.label}
              </span>
            </div>
            <span className="text-[18px] font-medium tracking-tight text-black">
              {card.value}
            </span>
          </div>
        );
      })}
    </section>
  );
}
