"use client";

import React from "react";
import { ArrowUpDown, ChevronDown } from "lucide-react";

export type SortOrderValue = "desc" | "asc";

interface SortOrderSelectProps {
  value: SortOrderValue;
  onChange: (next: SortOrderValue) => void;
  newestLabel?: string;
  oldestLabel?: string;
}

export function SortOrderSelect({
  value,
  onChange,
  newestLabel = "Newest First",
  oldestLabel = "Oldest First",
}: SortOrderSelectProps) {
  return (
    <div className="relative">
      <ArrowUpDown className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sky-600" />
      <select
        value={value}
        onChange={(e) =>
          onChange(e.target.value === "asc" ? "asc" : "desc")
        }
        className="cursor-pointer appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
        aria-label="Sort order"
      >
        <option value="desc">{newestLabel}</option>
        <option value="asc">{oldestLabel}</option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
    </div>
  );
}
