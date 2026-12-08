"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getAdminToken } from "@/lib/api/client";
import {
  Activity,
  BarChart3,
  Bell,
  ChevronDown,
  Crown,
  Droplets,
  Home,
  Layers,
  Link2,
  LogOut,
  Menu,
  MessageCircleWarning,
  User,
  UserPlus,
  X,
} from "lucide-react";

interface NavLink {
  type: "link";
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  type: "group";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children: { label: string; href: string }[];
}

type NavItem = NavLink | NavGroup;

const NAV_ITEMS: NavItem[] = [
  { type: "link", label: "Home", href: "/", icon: Home },
  { type: "link", label: "Link Analytics", href: "/link-analytics", icon: Link2 },
  { type: "link", label: "Vendor", href: "/vendor", icon: User },
  {
    type: "link",
    label: "Subscribe Vendor",
    href: "/subscribe-vendor",
    icon: UserPlus,
  },
  {
    type: "link",
    label: "Subscriptions",
    href: "/subscriptions",
    icon: Crown,
  },
  {
    type: "link",
    label: "Plans",
    href: "/plans",
    icon: Layers,
  },
  {
    type: "group",
    label: "Orders",
    icon: BarChart3,
    children: [
      { label: "Via Vendor", href: "/orders/via-vendor" },
      { label: "Via Customer", href: "/orders/via-customer" },
    ],
  },
  {
    type: "group",
    label: "Activities",
    icon: Activity,
    children: [
      { label: "Vendor Usage", href: "/activities/vendor-usage" },
      { label: "Vendor Downloads", href: "/activities/vendor-downloads" },
      { label: "Customer Downloads", href: "/activities/customer-downloads" },
      { label: "Country List", href: "/activities/country-list" },
    ],
  },
  {
    type: "link",
    label: "Queries",
    href: "/queries",
    icon: MessageCircleWarning,
  },
  {
    type: "link",
    label: "Send Notification",
    href: "/send-notification",
    icon: Bell,
  },
];

function isPathActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (pathname !== "/login" && !getAdminToken()) {
      router.replace("/login");
    }
  }, [pathname, router]);

  useEffect(() => {
    const next: Record<string, boolean> = {};
    for (const item of NAV_ITEMS) {
      if (item.type === "group") {
        next[item.label] = item.children.some((child) =>
          isPathActive(pathname, child.href),
        );
      }
    }
    setOpenGroups((prev) => ({ ...prev, ...next }));
  }, [pathname]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const linkClass = (active: boolean) =>
    `group flex items-center gap-3.5 rounded-xl px-4 py-3 text-[15px] transition-all duration-200 ${
      active
        ? "bg-gradient-to-r from-sky-500 to-cyan-500 font-semibold text-white shadow-[0_8px_20px_-6px_rgba(14,165,233,0.55)]"
        : "font-semibold text-black hover:bg-sky-100/75 hover:text-sky-900"
    }`;

  const iconClass = (active: boolean) =>
    `h-[19px] w-[19px] shrink-0 transition-colors ${
      active ? "text-white" : "text-sky-700 group-hover:text-sky-800"
    }`;

  const renderNav = () => (
    <>
      {NAV_ITEMS.map((item) => {
        if (item.type === "link") {
          const Icon = item.icon;
          const active = isPathActive(pathname, item.href);
          if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={linkClass(active)}
            >
              <Icon className={iconClass(active)} />
              <span>{item.label}</span>
            </Link>
          );
        }

        const Icon = item.icon;
        const expanded = Boolean(openGroups[item.label]);
        const groupActive = item.children.some((child) =>
          isPathActive(pathname, child.href),
        );

        if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
          <div key={item.label} className="space-y-1">
            <button
              type="button"
              onClick={() => toggleGroup(item.label)}
              className={`flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-left text-[15px] transition-all duration-200 ${
                groupActive
                  ? "bg-sky-100/85 font-bold text-black"
                  : "font-semibold text-black hover:bg-sky-100/75 hover:text-sky-900"
              }`}
              aria-expanded={expanded}
            >
              <Icon
                className={`h-[19px] w-[19px] shrink-0 ${
                  groupActive ? "text-sky-700" : "text-sky-700"
                }`}
              />
              <span className="flex-1">{item.label}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  expanded ? "rotate-180" : ""
                } text-black/70`}
              />
            </button>

            {expanded && (
              <div className="ml-4 space-y-0.5 border-l border-sky-200/80 pl-3">
                {item.children.map((child) => {
                  const active = isPathActive(pathname, child.href);
                  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-lg px-3 py-2.5 text-[14px] transition-colors ${
                        active
                          ? "bg-gradient-to-r from-sky-500 to-cyan-500 font-semibold text-white shadow-[0_6px_16px_-6px_rgba(14,165,233,0.5)]"
                          : "font-semibold text-black hover:bg-sky-100/75 hover:text-sky-900"
                      }`}
                    >
                      {child.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col px-5 py-7">
      <div className="mb-8 flex items-center justify-between px-2">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-sm shadow-sky-400/40">
            <Droplets className="h-5 w-5" />
          </div>
          <span className="text-[21px] font-bold tracking-tight text-black">
            MonthlyCards
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-black hover:bg-sky-100/70 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto pb-4" aria-label="Admin">
        {renderNav()}
      </nav>

      <div className="mt-auto border-t border-sky-200/70 pt-4">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            router.push("/logout");
          }}
          className={
            isPathActive(pathname, "/logout")
              ? linkClass(true)
              : "group flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-[15px] font-semibold text-black transition-all duration-200 hover:bg-rose-50/90 hover:text-rose-600"
          }
        >
          <LogOut
            className={
              isPathActive(pathname, "/logout")
                ? iconClass(true)
                : "h-[19px] w-[19px] shrink-0 text-black transition-colors group-hover:text-rose-600"
            }
          />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen w-full overflow-hidden bg-white">
      <aside className="relative hidden w-[260px] shrink-0 overflow-hidden border-r border-sky-100/90 shadow-[6px_0_30px_-12px_rgba(14,165,233,0.16)] lg:block">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(56,189,248,0.34),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(14,165,233,0.26),transparent_55%),linear-gradient(180deg,#e0f2fe_0%,#f0f9ff_50%,#e0f2fe_100%)]"
        />
        <div className="relative z-10 h-full bg-white/45 backdrop-blur-2xl">
          {sidebarContent}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[264px] overflow-hidden border-r border-sky-100 shadow-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(56,189,248,0.34),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(14,165,233,0.26),transparent_55%),linear-gradient(180deg,#e0f2fe_0%,#f0f9ff_50%,#e0f2fe_100%)]"
            />
            <div className="relative z-10 h-full bg-white/55 backdrop-blur-2xl">
              {sidebarContent}
            </div>
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col bg-white">
        <div className="flex items-center px-4 pt-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-100 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-sky-50"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5 text-sky-600" />
            <span>Menu</span>
          </button>
        </div>

        <main className="flex-1 bg-white p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
