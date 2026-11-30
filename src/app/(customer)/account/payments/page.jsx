
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  CreditCard,
  LoaderCircle,
  ArrowRight,
  Receipt,
} from "lucide-react";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchPayments() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({ search, status, page: "1", limit: "50" });
      const response = await fetch(`/api/customer/payments?${params}`, {
        cache: "no-store",
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to load payments");

      setPayments(result.data.payments || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(fetchPayments, 300);
    return () => clearTimeout(timer);
  }, [search, status]);

  const money = (amount, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(Number(amount || 0));

  const date = (value) =>
    value
      ? new Date(value).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

  const badge = {
    paid: "bg-green-50 text-green-700",
    pending: "bg-amber-50 text-amber-700",
    failed: "bg-red-50 text-red-700",
    refunded: "bg-blue-50 text-blue-700",
    partially_refunded: "bg-purple-50 text-purple-700",
  };

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#78933a]">
          Billing & transactions
        </p>
        <h1 className="mt-1 text-2xl font-bold">My Payments</h1>
        <p className="mt-1 text-sm text-gray-500">
          View your payment history, transaction details and invoices.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total successful payments</p>
          <p className="mt-2 text-2xl font-bold">{money(totalPaid)}</p>
        </div>
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Transactions shown</p>
          <p className="mt-2 text-2xl font-bold">{payments.length}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-white p-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border px-3">
          <Search size={17} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payment number..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border bg-white px-4 py-3 text-sm"
        >
          <option value="all">All payments</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
          <option value="partially_refunded">Partially refunded</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button onClick={fetchPayments} className="ml-2 underline">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center">
          <CreditCard size={40} className="mx-auto text-gray-400" />
          <h3 className="mt-4 font-bold">No payments found</h3>
          <p className="mt-2 text-sm text-gray-500">
            Your completed and pending transactions will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-white">
          <div className="hidden grid-cols-5 gap-4 border-b bg-gray-50 px-5 py-3 text-xs font-semibold text-gray-500 md:grid">
            <span>PAYMENT</span>
            <span>ORDER</span>
            <span>DATE</span>
            <span>AMOUNT</span>
            <span>STATUS</span>
          </div>

          {payments.map((payment) => (
            <Link
              key={payment.id}
              href={`/account/payments/${payment.id}`}
              className="grid grid-cols-2 items-center gap-3 border-b px-5 py-4 last:border-0 hover:bg-gray-50 md:grid-cols-5"
            >
              <div>
                <p className="text-sm font-bold">{payment.payment_number}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {payment.payment_method || payment.provider || "Payment"}
                </p>
              </div>

              <div className="text-xs text-gray-500">
                <span className="md:hidden">Order: </span>
                {payment.customer_orders?.order_number || "—"}
              </div>

              <p className="text-xs text-gray-500">{date(payment.created_at)}</p>

              <p className="text-sm font-bold">
                {money(payment.amount, payment.currency)}
              </p>

              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badge[payment.status] || "bg-gray-100 text-gray-600"}`}>
                  {payment.status.replaceAll("_", " ")}
                </span>
                <ArrowRight size={16} className="text-gray-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
