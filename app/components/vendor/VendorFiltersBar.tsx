"use client";

import React from "react";
import { ChevronDown, Globe, Search } from "lucide-react";
import { SortOrderSelect, SortOrderValue } from "../SortOrderSelect";

export interface GeoOption {
  id: number;
  name: string;
}

interface VendorFiltersBarProps {
  countries: GeoOption[];
  states: GeoOption[];
  cities: GeoOption[];
  countryId: string;
  stateId: string;
  cityId: string;
  status: "all" | "active" | "suspend";
  sortOrder: SortOrderValue;
  search: string;
  pageSize: number;
  onCountryChange: (value: string) => void;
  onStateChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onStatusChange: (value: "all" | "active" | "suspend") => void;
  onSortOrderChange: (value: SortOrderValue) => void;
  onSearchChange: (value: string) => void;
  onPageSizeChange: (value: number) => void;
}

export function VendorFiltersBar({
  countries,
  states,
  cities,
  countryId,
  stateId,
  cityId,
  status,
  sortOrder,
  search,
  pageSize,
  onCountryChange,
  onStateChange,
  onCityChange,
  onStatusChange,
  onSortOrderChange,
  onSearchChange,
  onPageSizeChange,
}: VendorFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-100 bg-white p-2.5 shadow-[0_6px_18px_-12px_rgba(14,165,233,0.14)]">
      <div className="relative min-w-[140px]">
        <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sky-600" />
        <select
          value={countryId}
          onChange={(e) => onCountryChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
          aria-label="Select Country"
        >
          <option value="">All Countries</option>
          {countries.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      </div>

      <div className="relative min-w-[125px]">
        <select
          value={stateId}
          onChange={(e) => onStateChange(e.target.value)}
          disabled={!countryId}
          className="w-full appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-3 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400 disabled:bg-slate-50 disabled:text-slate-400"
          aria-label="Select State"
        >
          <option value="">All States</option>
          {states.map((s) => (
            <option key={s.id} value={String(s.id)}>
              {s.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      </div>

      <div className="relative min-w-[120px]">
        <select
          value={cityId}
          onChange={(e) => onCityChange(e.target.value)}
          disabled={!stateId}
          className="w-full appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-3 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400 disabled:bg-slate-50 disabled:text-slate-400"
          aria-label="Select City"
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      </div>

      <div className="relative min-w-[125px]">
        <select
          value={status}
          onChange={(e) =>
            onStatusChange(e.target.value as "all" | "active" | "suspend")
          }
          className="w-full appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-3 pr-7 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
          aria-label="Filter by Status"
        >
          <option value="all">Status: All</option>
          <option value="active">Active</option>
          <option value="suspend">Suspended</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      </div>

      <SortOrderSelect value={sortOrder} onChange={onSortOrderChange} />

      <div className="relative flex-1 min-w-[200px]">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search name, ID, phone, email..."
          className="w-full rounded-lg border border-sky-200/80 bg-white py-1.5 pl-8 pr-3 text-[12px] font-medium text-black placeholder:text-slate-400 outline-none focus:border-sky-400"
        />
      </div>

      <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
        <span>Show</span>
        <div className="relative">
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="appearance-none rounded-lg border border-sky-200/80 bg-white py-1.5 pl-2.5 pr-6 text-[12px] font-semibold text-black outline-none focus:border-sky-400"
            aria-label="Entries per page"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        </div>
      </div>
    </div>
  );
}
