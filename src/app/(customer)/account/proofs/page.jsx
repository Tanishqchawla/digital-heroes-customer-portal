
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  FileCheck,
  LoaderCircle,
  ArrowRight,
  Clock,
} from "lucide-react";

export default function ProofsPage() {
  const [proofs, setProofs] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchProofs() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({ search, status });

      const response = await fetch(
        `/api/customer/proofs?${params.toString()}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load proofs");
      }

      setProofs(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(fetchProofs, 300);
    return () => clearTimeout(timer);
  }, [search, status]);

  const statusStyle = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-green-50 text-green-700",
    changes_requested: "bg-red-50 text-red-700",
  };

  function formatDate(value) {
    return value
      ? new Date(value).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#78933a]">
          Artwork review
        </p>
        <h1 className="mt-1 text-2xl font-bold">Proof Approvals</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review your print artwork and approve it before production.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Total proofs", proofs.length],
          ["Pending", proofs.filter((p) => p.status === "pending").length],
          ["Approved", proofs.filter((p) => p.status === "approved").length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-white p-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border px-3">
          <Search size={17} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search proofs..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border bg-white px-4 py-3 text-sm"
        >
          <option value="all">All proofs</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="changes_requested">Changes requested</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button onClick={fetchProofs} className="ml-2 underline">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : proofs.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center">
          <FileCheck size={40} className="mx-auto text-gray-400" />
          <h3 className="mt-4 font-bold">No proofs available</h3>
          <p className="mt-2 text-sm text-gray-500">
            Artwork sent for approval will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {proofs.map((proof) => (
            <Link
              key={proof.id}
              href={`/account/proofs/${proof.id}`}
              className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 transition hover:border-[#91ad4c] sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#f0f4e8] text-[#78933a]">
                  <FileCheck size={23} />
                </div>

                <div>
                  <h3 className="font-bold">{proof.proof_name}</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {proof.customer_orders?.order_number || "No linked order"}
                    {" · "}
                    {proof.customer_orders?.project_name || "Artwork proof"}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={12} /> {formatDate(proof.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle[proof.status] || "bg-gray-100 text-gray-600"}`}>
                  {proof.status?.replaceAll("_", " ")}
                </span>
                <ArrowRight size={17} className="text-gray-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
