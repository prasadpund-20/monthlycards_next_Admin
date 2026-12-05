"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Phone, Smartphone } from "lucide-react";

interface DownloadLead {
  id: number;
  deviceModel: string;
  platform: "Android" | "iOS";
  city: string;
  source: string;
  installedAt: string;
  loggedIn: boolean;
  vendorName?: string;
  mobile?: string;
}

const RECENT_DOWNLOADS: DownloadLead[] = [
  {
    id: 1,
    deviceModel: "Motorola Edge 30",
    platform: "Android",
    city: "Mumbai",
    source: "Play Store",
    installedAt: "10m ago",
    loggedIn: true,
    vendorName: "Aqua Pure Supply",
    mobile: "+91 98201 44510",
  },
  {
    id: 2,
    deviceModel: "Redmi Note 13",
    platform: "Android",
    city: "Pune",
    source: "Organic",
    installedAt: "28m ago",
    loggedIn: false,
  },
  {
    id: 3,
    deviceModel: "iPhone 14",
    platform: "iOS",
    city: "Delhi",
    source: "App Store",
    installedAt: "1h ago",
    loggedIn: true,
    vendorName: "Himalaya Water",
    mobile: "+91 98112 77890",
  },
  {
    id: 4,
    deviceModel: "Samsung Galaxy A54",
    platform: "Android",
    city: "Bangalore",
    source: "Play Store",
    installedAt: "2h ago",
    loggedIn: false,
  },
  {
    id: 5,
    deviceModel: "Vivo V29",
    platform: "Android",
    city: "Hyderabad",
    source: "Referral",
    installedAt: "3h ago",
    loggedIn: true,
    vendorName: "Blue Drop Jars",
    mobile: "+91 90004 33211",
  },
];

export function RecentDownloadsCard() {
  const [filter, setFilter] = useState<"all" | "logged_in" | "unlinked">("all");

  const items = RECENT_DOWNLOADS.filter((item) => {
    if (filter === "logged_in") return item.loggedIn;
    if (filter === "unlinked") return !item.loggedIn;
    return true;
  }).slice(0, 3);

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-sky-600" />
          <h2 className="text-[14px] font-bold text-black">Recent Downloads</h2>
        </div>

        <Link
          href="/activities/vendor-downloads"
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-sky-600 transition hover:text-sky-700"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 border-b border-sky-50 px-4 py-2.5">
        {(
          [
            { key: "all", label: "All" },
            { key: "logged_in", label: "Logged In (True)" },
            { key: "unlinked", label: "Unlinked (False)" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              filter === tab.key
                ? "bg-sky-600 text-white"
                : "bg-sky-50 text-slate-600 hover:bg-sky-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 divide-y divide-sky-50 overflow-y-auto px-4">
        {items.map((item) => (
          <div key={item.id} className="py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-black">
                  {item.deviceModel}{" "}
                  <span className="text-[11px] font-medium text-slate-500">
                    · {item.platform}
                  </span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <MapPin className="h-3 w-3 text-sky-600" />
                  <span>{item.city}</span>
                  <span>•</span>
                  <span>{item.source}</span>
                  <span>•</span>
                  <span>{item.installedAt}</span>
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  item.loggedIn
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.loggedIn ? "Login: True" : "Login: False"}
              </span>
            </div>

            {item.loggedIn && item.mobile ? (
              <div className="mt-1.5 flex items-center justify-between rounded-lg bg-sky-50/70 px-2.5 py-1.5 text-[12px]">
                <span className="truncate font-semibold text-slate-800">
                  {item.vendorName}
                </span>
                <a
                  href={`tel:${item.mobile.replace(/\s+/g, "")}`}
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-sky-700 hover:underline"
                >
                  <Phone className="h-3 w-3" />
                  {item.mobile}
                </a>
              </div>
            ) : (
              <p className="mt-1 text-[11px] italic text-slate-400">
                Not signed up yet — mobile unavailable
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
