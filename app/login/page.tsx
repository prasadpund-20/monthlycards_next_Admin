"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Droplets,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Mail,
  Users,
} from "lucide-react";
import { API_ENDPOINTS, buildApiUrl } from "@/lib/api/endpoints";
import { getAdminToken, setAdminToken, setAdminUser } from "@/lib/api/client";

const REMEMBER_EMAIL_KEY = "mc_admin_remember_email";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getAdminToken()) {
      router.replace("/");
      return;
    }
    try {
      const savedEmail = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage errors.
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const trimmedEmail = email.trim();
      const res = await fetch(buildApiUrl(API_ENDPOINTS.auth.adminLogin), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(
          json?.error?.message ||
            json?.message ||
            "Invalid admin email or password.",
        );
        return;
      }

      const token = json?.data?.accessToken;
      if (!token) {
        setError("Login succeeded but no access token was returned.");
        return;
      }

      try {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors.
      }

      setAdminToken(token);
      if (json?.data?.user) {
        setAdminUser(json.data.user);
      }
      router.replace("/");
    } catch {
      setError("Unable to reach server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
      {/* Left half: Background image with dark navy gradient overlay, logo at top, and portal highlights */}
      <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-[#081b33] px-8 py-10 text-white sm:px-14 sm:py-12 lg:min-h-screen lg:px-16 lg:py-14">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/36dccab7-5960-4b2d-8bbb-2068379ec536.webp')",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#071b33]/85 via-[#0b2545]/60 to-[#061426]/70"
        />

        {/* Top logo */}
        <div className="relative z-10">
          <img
            src="/Creatoactive_Studio_LLP-White.svg"
            alt="Creatoactive Studio LLP"
            className="h-auto w-44 sm:w-52"
          />
        </div>

        {/* Middle hero content */}
        <div className="relative z-10 my-auto w-full max-w-md py-10">
          <div className="mb-6 h-px w-10 bg-white/40" />

          <h1 className="text-[32px] leading-[1.15] tracking-tight sm:text-[40px]">
            <span className="block font-bold text-white">MonthlyCards</span>
            <span className="block font-light text-white/85">Admin Portal</span>
          </h1>

          <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-slate-200/90">
            Manage vendors, customers, orders and subscriptions — all in one
            place.
          </p>

          <ul className="mt-8 space-y-4">
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs">
                <BarChart3 className="h-4 w-4 text-sky-200" />
              </span>
              <span className="text-[13.5px] font-medium text-white/95">
                Real-time insights
              </span>
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs">
                <Users className="h-4 w-4 text-sky-200" />
              </span>
              <span className="text-[13.5px] font-medium text-white/95">
                Manage users &amp; vendors
              </span>
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs">
                <Layers className="h-4 w-4 text-sky-200" />
              </span>
              <span className="text-[13.5px] font-medium text-white/95">
                Track orders &amp; subscriptions
              </span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 hidden lg:block" />
      </div>

      {/* Right half: Centered MonthlyCards Admin login form */}
      <div className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-sky-50/70 px-5 py-12 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-100/50 blur-3xl"
        />

        <div className="relative z-10 w-full max-w-[400px]">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0070d2] text-white shadow-md shadow-sky-600/20">
              <Droplets className="h-5 w-5" />
            </div>
            <h2 className="text-[22px] font-bold tracking-tight text-slate-900">
              MonthlyCards Admin
            </h2>
            <p className="mt-1 text-[13px] text-slate-500">
              Sign in to continue to the admin portal
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.14)] sm:p-7">
            {error ? (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-[12px] font-semibold text-slate-700"
                >
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your admin email"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-[13.5px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0070d2] focus:ring-2 focus:ring-[#0070d2]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-[12px] font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-10 text-[13.5px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0070d2] focus:ring-2 focus:ring-[#0070d2]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 transition hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#0070d2] focus:ring-[#0070d2]"
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0070d2] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition hover:bg-[#005eb0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{loading ? "Signing in..." : "Sign In"}</span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
