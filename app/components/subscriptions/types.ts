export type RevenuePeriodKey = "7d" | "30d" | "90d" | "12m" | "all";
export type BillingCycleKey = "monthly" | "annual" | "custom" | "free";

export interface VendorMix {
  totalVendors: number;
  free: number;
  activePaid: number;
  expiredPaid: number;
  paidConversionPct: number;
}

export interface PlanRevenueRow {
  plan: string;
  planName?: string;
  billingCycle?: string;
  count: number;
  revenue: number;
}

export interface CycleRevenueRow {
  cycle: string;
  label: string;
  count: number;
  revenue: number;
}

export interface PaidVendorPlanRow {
  plan: string;
  planName: string;
  billingCycle: string;
  count: number;
  activeCount: number;
  expiredCount: number;
  revenue: number;
}

export interface SubscriptionTrendPoint {
  key: string;
  label: string;
  revenue: number;
  subscribers: number;
}

export interface RevenueAnalyticsData {
  period?: {
    key: RevenuePeriodKey;
    fromDate: string | null;
    toDate: string;
    granularity: "day" | "month";
    label: string;
  };
  totalRevenue: number;
  totalSubscriptions: number;
  lifetimeRevenue?: number;
  lifetimeSubscriptions?: number;
  vendorMix: VendorMix;
  revenueByPlan: PlanRevenueRow[];
  revenueByCycle?: CycleRevenueRow[];
  paidVendorsByPlan?: PaidVendorPlanRow[];
  availablePlans?: string[];
  trend?: SubscriptionTrendPoint[];
}

export type SubscriptionFilter =
  | { kind: "all" }
  | { kind: "status"; status: "free" | "paid_active" | "expired" }
  | { kind: "plan"; planName: string };

export interface VendorSubRow {
  vendorId: number;
  name: string;
  email: string | null;
  contact: string | null;
  cityName: string | null;
  countryName?: string | null;
  joinDate: string | null;
  subscriptionDate?: string | null;
  endDate: string | null;
  subscriptionType: string;
  planName?: string;
  billingCycle?: BillingCycleKey;
  billingCycleLabel?: string;
  durationDays?: number | null;
  effectiveStatus: string;
  subscriptionAmount?: number;
  status?: "active" | "suspend";
  customerCount: number;
  driverCount?: number;
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const monthLabel = MONTH_LABELS[month - 1];
  if (!monthLabel) return iso;
  return `${String(day).padStart(2, "0")} ${monthLabel} ${year}`;
}
