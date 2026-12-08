"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { apiFetch, clearAdminSession } from "@/lib/api/client";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await apiFetch(API_ENDPOINTS.auth.adminLogout, { method: "POST" });
      } catch {
        // Ignore network errors during logout cleanup.
      } finally {
        clearAdminSession();
        if (active) {
          router.replace("/login");
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-[13.5px] font-medium text-slate-500">
      Signing out...
    </div>
  );
}
