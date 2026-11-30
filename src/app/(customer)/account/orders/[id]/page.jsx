
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  ArrowLeft,
  Package,
  Truck,
  CreditCard,
  LoaderCircle,
  MapPin,
  RefreshCw,
} from "lucide-react";

import PayNowButton from "@/components/pay-now-button";

export default function OrderDetailsPage() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrder = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`/api/customer/orders/${id}`, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load order");
      }

      setOrder(result.data);
    } catch (err) {
      setError(err.message || "Unable to load order");
    }
  }, [id]);

  const fetchPayment = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/customer/payments?search=&status=&page=1&limit=50`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load payments");
      }

      const payments = result.data?.payments || [];

      // Find transaction linked to this order.
      // Prefer pending transaction so customer can retry payment.
      const orderPayments = payments.filter(
        (item) => item.order_id === id
      );

      const selectedPayment =
        orderPayments.find((item) => item.status === "pending") ||
        orderPayments.find((item) => item.status === "failed") ||
        orderPayments.find((item) => item.status === "paid") ||
        orderPayments[0] ||
        null;

      setPayment(selectedPayment);
    } catch (err) {
      console.error("Payment fetch error:", err);
      setPayment(null);
    }
  }, [id]);

  const loadDetails = useCallback(async () => {
    setLoading(true);

    await Promise.all([
      fetchOrder(),
      fetchPayment(),
    ]);

    setLoading(false);
  }, [fetchOrder, fetchPayment]);

  useEffect(() => {
    if (id) loadDetails();
  }, [id, loadDetails]);

  const handlePaymentSuccess = async () => {
    await loadDetails();
  };

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(value || 0));

  const date = (value) =>
    value
      ? new Date(value).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-600">
        {error || "Order not found"}

        <div className="mt-4">
          <Link href="/account/orders" className="underline">
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  const address =
    typeof order.delivery_address === "string"
      ? order.delivery_address
      : order.delivery_address
      ? Object.values(order.delivery_address).filter(Boolean).join(", ")
      : "No delivery address available";

  const isPaid =
    order.payment_status === "paid" ||
    payment?.status === "paid";

  const canPay =
    !isPaid &&
    order.payment_status !== "refunded" &&
    ["pending", "failed", "unpaid"].includes(
      payment?.status || order.payment_status
    );

  return (
    <div className="space-y-6">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black"
      >
        <ArrowLeft size={16} />
        Back to orders
      </Link>

      {/* Order Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Order details</p>

          <h1 className="mt-1 text-2xl font-bold">
            {order.project_name || "Print Project"}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {order.order_number} · Placed on {date(order.created_at)}
          </p>
        </div>

        <span className="w-fit rounded-full bg-[#eff5df] px-4 py-2 text-sm font-semibold capitalize text-[#66852b]">
          {order.status?.replaceAll("_", " ")}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">

          {/* Order Items */}
          <section className="rounded-2xl border bg-white p-5">
            <h2 className="mb-5 flex items-center gap-2 font-bold">
              <Package size={19} />
              Order items
            </h2>

            {order.items?.length ? (
              <div className="divide-y">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="font-semibold">
                        {item.product_name}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {item.description}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold">
                      {money(item.total_price)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No items available for this order.
              </p>
            )}
          </section>

          {/* Delivery Tracking */}
          <section className="rounded-2xl border bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 font-bold">
              <Truck size={19} />
              Delivery & tracking
            </h2>

            <div className="space-y-3 text-sm">
              <p>
                <span className="text-gray-500">Courier: </span>
                {order.courier_name || "Not assigned"}
              </p>

              <p>
                <span className="text-gray-500">Tracking number: </span>
                {order.tracking_number || "Not available yet"}
              </p>

              <p>
                <span className="text-gray-500">Estimated delivery: </span>
                {date(order.estimated_delivery)}
              </p>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="rounded-2xl border bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold">
              <MapPin size={19} />
              Delivery address
            </h2>

            <p className="text-sm leading-6 text-gray-600">
              {address}
            </p>
          </section>
        </div>

        {/* Payment Summary */}
        <aside className="h-fit rounded-2xl border bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold">
              <CreditCard size={19} />
              Payment summary
            </h2>

            <button
              type="button"
              onClick={loadDetails}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              title="Refresh payment status"
            >
              <RefreshCw size={15} />
            </button>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>{money(order.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Tax</span>
              <span>{money(order.tax)}</span>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{money(order.total)}</span>
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-500">
                Payment status
              </p>

              <p
                className={`mt-1 font-semibold capitalize ${
                  isPaid ? "text-green-600" : "text-orange-600"
                }`}
              >
                {isPaid
                  ? "Paid"
                  : payment?.status?.replaceAll("_", " ") ||
                    order.payment_status ||
                    "Unpaid"}
              </p>
            </div>

            {payment && (
              <div className="space-y-2 border-t pt-4">
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Payment reference</span>
                  <span className="text-right font-medium">
                    {payment.payment_number}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Method</span>
                  <span className="font-medium">
                    {payment.payment_method || "—"}
                  </span>
                </div>
              </div>
            )}

            {/* Razorpay Pay Now */}
            {canPay && (
              <div className="border-t pt-4">
                <p className="mb-3 text-xs text-gray-500">
                  Complete your payment securely using Razorpay.
                </p>

                <PayNowButton
                  orderId={order.id}
                  onSuccess={handlePaymentSuccess}
                />
              </div>
            )}

            {isPaid && (
              <div className="rounded-lg bg-green-50 p-3 text-center text-sm font-semibold text-green-700">
                <span className="mr-2">✓</span>
                Payment completed
              </div>
            )}
          </div>

          {order.notes && (
            <div className="mt-5 border-t pt-4">
              <p className="text-xs text-gray-500">Order notes</p>
              <p className="mt-2 text-sm">{order.notes}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
