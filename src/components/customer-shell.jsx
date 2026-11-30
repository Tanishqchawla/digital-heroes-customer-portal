
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  Palette,
  Eye,
  CreditCard,
  MapPin,
  UserRound,
  Headset,
  Menu,
  X,
  Bell,
  ChevronDown,
  LogOut,
  Sparkles,
} from "lucide-react";

import { customerLogout } from "@/lib/auth";

const nav = [
  ["Overview", "/account", LayoutDashboard],
  ["My Orders", "/account/orders", Package],
  ["My Designs", "/account/designs", Palette],
  ["Proof Approvals", "/account/proofs", Eye],
  ["Payments", "/account/payments", CreditCard],
  ["Addresses", "/account/addresses", MapPin],
  ["Profile", "/account/profile", UserRound],
  ["Support", "/account/support", Headset],
];

export default function CustomerShell({ children }) {
  const path = usePathname();

  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);

  const [customer, setCustomer] = useState({
    name: "Customer",
    initials: "C",
  });

  const [profileLoading, setProfileLoading] = useState(true);

  const title =
    nav.find((item) => item[1] === path)?.[0] || "Details";

  // Fetch logged-in customer profile
  useEffect(() => {
    let active = true;

    async function loadCustomer() {
      try {
        const response = await fetch("/api/customer/profile", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to fetch customer profile"
          );
        }

        if (active && result.data) {
          const name = result.data.full_name?.trim() || "Customer";

          const initials = name
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => word.charAt(0))
            .join("")
            .slice(0, 2)
            .toUpperCase();

          setCustomer({
            name,
            initials: initials || "C",
          });
        }
      } catch (error) {
        console.error("Customer profile error:", error);
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    }

    loadCustomer();

    return () => {
      active = false;
    };
  }, []);

  // Sidebar
  const Side = () => (
    <aside className="flex h-full flex-col bg-[#171c16] text-white">
      <Link
        href="/account"
        className="flex items-center gap-3 border-b border-white/10 px-6 py-6"
      >
        <span className="rounded-xl bg-[#d8ff67] p-2 text-[#171c16]">
          <Sparkles size={20} />
        </span>

        <span className="text-sm font-extrabold tracking-wider">
          DIGITAL HEROES
        </span>
      </Link>

      <div className="px-4 pt-6">
        <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-widest text-white/35">
          Workspace
        </p>

        {nav.map(([label, href, Icon]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMobile(false)}
            className={`mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] transition ${
              path === href ||
              (href !== "/account" && path.startsWith(href + "/"))
                ? "bg-[#d8ff67] font-bold text-[#171c16]"
                : "text-white/65 hover:bg-white/10"
            }`}
          >
            <Icon size={17} />
            {label}
          </Link>
        ))}
      </div>

      <div className="mt-auto p-5 text-xs text-white/40">
        © 2026 Digital Heroes
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f7f7f4] lg:flex">

      {/* Desktop Sidebar */}
      <div className="fixed inset-y-0 hidden w-[258px] lg:block">
        <Side />
      </div>

      {/* Mobile Sidebar */}
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMobile(false)}
            className="absolute inset-0 bg-black/40"
          />

          <div className="relative h-full w-[280px]">
            <button
              onClick={() => setMobile(false)}
              className="absolute right-3 top-3 z-10 text-white"
            >
              <X />
            </button>

            <Side />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 flex-1 lg:ml-[258px]">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e6e8e1] bg-[#f7f7f4]/95 px-4 backdrop-blur sm:px-8">

          <div className="flex items-center gap-3">

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobile(true)}
              className="rounded-lg border border-[#e6e8e1] bg-white p-2 lg:hidden"
            >
              <Menu size={18} />
            </button>

            <div>
              <p className="text-[11px] text-[#8a9085]">
                Welcome back,{" "}
                {profileLoading
                  ? "..."
                  : customer.name.split(" ")[0]}
              </p>

              <h1 className="text-lg font-bold">
                {title}
              </h1>
            </div>
          </div>

          {/* Header Right */}
          <div className="flex items-center gap-3">

            {/* Notifications */}
            <button className="relative rounded-xl border border-[#e6e8e1] bg-white p-2.5">
              <Bell size={17} />

              <i className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#8aa93b]" />
            </button>

            {/* Customer Profile Dropdown */}
            <div className="relative">

              <button
                onClick={() => setMenu(!menu)}
                className="flex items-center gap-2 rounded-xl border border-[#e6e8e1] bg-white p-1.5"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#eaf0df] text-xs font-bold text-[#5c7529]">
                  {customer.initials}
                </span>

                <span className="hidden text-xs font-semibold sm:block">
                  {customer.name}
                </span>

                <ChevronDown size={14} />
              </button>

              {/* Dropdown Menu */}
              {menu && (
                <div className="absolute right-0 top-12 w-44 rounded-xl border border-[#e6e8e1] bg-white p-2 shadow-xl">

                  <Link
                    className="block rounded-lg p-2 text-xs hover:bg-gray-50"
                    href="/account/profile"
                    onClick={() => setMenu(false)}
                  >
                    My profile
                  </Link>

                  <button
                    className="block w-full rounded-lg p-2 text-left text-xs text-red-600 hover:bg-red-50"
                    onClick={async () => {
                      setMenu(false);
                      await customerLogout();
                    }}
                  >
                    <LogOut
                      className="mr-2 inline"
                      size={13}
                    />
                    Sign out
                  </button>

                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-8 lg:px-10">
          {children}
        </main>

      </div>
    </div>
  );
}
