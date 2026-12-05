"use client";

import React, { useState } from "react";
import { DashboardHeader } from "./components/dashboard/DashboardHeader";
import { ExpiringSoonCard } from "./components/dashboard/ExpiringSoonCard";
import { LifetimeKpisCard } from "./components/dashboard/LifetimeKpisCard";
import { PeriodSummaryCard } from "./components/dashboard/PeriodSummaryCard";
import { RecentDownloadsCard } from "./components/dashboard/RecentDownloadsCard";
import { RevenueByPlanCard } from "./components/dashboard/RevenueByPlanCard";
import { RevenueOrdersTrendCard } from "./components/dashboard/RevenueOrdersTrendCard";
import { TodaySnapshotCard } from "./components/dashboard/TodaySnapshotCard";
import { TopCitiesCard } from "./components/dashboard/TopCitiesCard";
import { VendorPlanMixCard } from "./components/dashboard/VendorPlanMixCard";

export default function HomePage() {
  const [periodType, setPeriodType] = useState("rolling");
  const [windowDays, setWindowDays] = useState("30");
  const [selectedMonth, setSelectedMonth] = useState("2025-01");

  return (
    <div className="space-y-6">
      <DashboardHeader
        periodType={periodType}
        onPeriodTypeChange={setPeriodType}
        windowDays={windowDays}
        onWindowDaysChange={setWindowDays}
        selectedMonth={selectedMonth}
        onSelectedMonthChange={setSelectedMonth}
      />

      <LifetimeKpisCard />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <TodaySnapshotCard />
        <PeriodSummaryCard windowDays={windowDays} />
        <VendorPlanMixCard />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <RevenueOrdersTrendCard />
        </div>
        <div className="xl:col-span-4">
          <RecentDownloadsCard />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <ExpiringSoonCard />
        <RevenueByPlanCard />
        <TopCitiesCard />
      </section>
    </div>
  );
}
