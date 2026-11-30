
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Package, ArrowRight, LoaderCircle } from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  async function fetchOrders() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        search,
        status,
        page: "1",
        limit: "50",
      });

      const response = await fetch(
        `/api/customer/orders?${params.toString()}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch orders");
      }

      setOrders(result.data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, [search, status]);

  function formatDate(date) {
    return date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";
  }

  function formatPrice(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-gray-500">Workspace</p>
        <h1 className="text-2xl font-bold">My Orders</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track every print project from checkout to delivery.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border bg-white px-4">
          <Search size={18} className="text-gray-400" />
          <input
            className="w-full py-3 text-sm outline-none"
            placeholder="Search order number or project..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="rounded-xl border bg-white px-4 py-3 text-sm outline-none"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="in_production">In Production</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
          <button
            onClick={fetchOrders}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center">
          <Package size={36} className="mx-auto text-gray-400" />
          <h3 className="mt-4 font-semibold">No orders found</h3>
          <p className="mt-2 text-sm text-gray-500">
            Your orders will appear here once they are created.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 transition hover:border-[#91b34a] sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-[#f0f4e8] p-3 text-[#78933a]">
                  <Package size={23} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    {order.project_name || "Print Project"}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {order.order_number} · {formatDate(order.created_at)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Payment: {order.payment_status}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="sm:text-right">
                  <p className="font-bold">{formatPrice(order.total)}</p>
                  <span className="text-xs capitalize text-gray-500">
                    {order.status?.replaceAll("_", " ")}
                  </span>
                </div>
                <ArrowRight size={18} className="text-gray-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
