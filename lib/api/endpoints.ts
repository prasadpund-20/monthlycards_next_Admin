/**
 * Centralized API endpoint definitions for the MonthlyCards Admin Panel.
 * Base URL defaults to local Node backend in dev and can be overridden via
 * NEXT_PUBLIC_API_BASE_URL.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "https://monthlycardsnodebe-production.up.railway.app/api/v1";

export const API_ENDPOINTS = {
  auth: {
    adminLogin: "/auth/admin/login",
    adminLogout: "/auth/admin/logout",
    me: "/auth/me",
    refresh: "/auth/refresh",
  },

  dashboard: {
    overview: "/admin/dashboard",
  },

  analytics: {
    appDownloads: "/admin/analytics/app-downloads",
    revenue: "/admin/analytics/revenue",
    links: "/admin/analytics/links",
    countries: "/admin/countries",
  },

  vendors: {
    list: "/admin/vendors",
    detail: (vendorId: number | string) => `/admin/vendors/${vendorId}`,
    updateStatus: (vendorId: number | string) =>
      `/admin/vendors/${vendorId}/status`,
    payments: (vendorId: number | string) =>
      `/admin/vendors/${vendorId}/payments`,
    customers: (vendorId: number | string) =>
      `/admin/vendors/${vendorId}/customers`,
    drivers: (vendorId: number | string) =>
      `/admin/vendors/${vendorId}/drivers`,
    subscribable: "/admin/subscriptions/vendors",
    grantSubscription: (vendorId: number | string) =>
      `/admin/vendors/${vendorId}/subscription`,
  },

  activity: {
    vendorUsage: "/admin/activity/vendor-usage",
    viaVendor: "/admin/activity/via-vendor",
    viaCustomer: "/admin/activity/via-customer",
    downloads: "/admin/activity/downloads",
  },

  marketing: {
    cohorts: "/admin/marketing/cohorts",
  },

  crm: {
    calls: "/admin/crm/calls",
    syncFromVendors: "/admin/crm/calls/sync-from-vendors",
    updateCall: (callId: number | string) => `/admin/crm/calls/${callId}`,
  },

  promos: {
    list: "/admin/promos",
    create: "/admin/promos",
    update: (promoId: number | string) => `/admin/promos/${promoId}`,
    remove: (promoId: number | string) => `/admin/promos/${promoId}`,
  },

  config: {
    appVersion: "/admin/app-version",
  },

  support: {
    helpQueries: "/admin/help-queries",
    updateHelpQuery: (ticketId: number | string) =>
      `/admin/help-queries/${ticketId}`,
    broadcastNotification: "/admin/notifications/broadcast",
  },

  plans: {
    list: "/plans",
    adminList: "/admin/plans",
    create: "/admin/plans",
    update: (planId: number | string) => `/admin/plans/${planId}`,
  },

  reference: {
    countries: "/reference/countries",
    states: (countryId: number | string) =>
      `/reference/countries/${countryId}/states`,
    cities: (stateId: number | string) => `/reference/states/${stateId}/cities`,
    languages: "/reference/languages",
    appVersion: "/reference/app-version",
  },
} as const;

/**
 * Builds a full API URL with optional query parameters (skipping undefined/null/empty values).
 */
export function buildApiUrl(
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  const normalizedPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedPath}`;
  if (!params) return url;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }

  const qs = search.toString();
  return qs ? `${url}?${qs}` : url;
}
