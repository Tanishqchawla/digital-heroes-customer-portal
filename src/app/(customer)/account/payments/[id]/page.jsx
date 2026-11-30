
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Receipt,
  LoaderCircle,
  Download,
  CheckCircle,
} from "lucide-react";

export default function PaymentDetailsPage() {
  const { id } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    async function fetchPayment() {
      try {
        setLoading(true);

        const response = await fetch(`/api/customer/payments/${id}`, {
          cache: "no-store",
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Payment not found");

        setPayment(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPayment();
  }, [id]);

  const money = (amount, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(Number(amount || 0));

  const date = (value) =>
    value
      ? new Date(value).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "—";

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-sm text-red-600">
        {error || "Payment not found"}
        <div className="mt-3">
          <Link href="/account/payments" className="underline">
            Back to payments
          </Link>
        </div>
      </div>
    );
  }

  const successful = payment.status === "paid";

  return (
    <div className="space-y-6">
      <Link
        href="/account/payments"
        className="inline-flex items-center gap-2 text-sm text-gray-500"
      >
        <ArrowLeft size={16} /> Back to payments
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#78933a]">
          Transaction details
        </p>
        <h1 className="mt-1 text-2xl font-bold">Payment details</h1>
        <p className="mt-1 text-sm text-gray-500">{payment.payment_number}</p>
      </div>

      <div className="rounded-2xl border bg-white p-6">
        <div className="text-center">
          <div className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${successful ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-500"}`}>
            {successful ? <CheckCircle size={29} /> : <CreditCard size={27} />}
          </div>

          <p className="mt-4 text-sm text-gray-500">Transaction amount</p>
          <h2 className="mt-1 text-3xl font-extrabold">
            {money(payment.amount, payment.currency)}
          </h2>

          <span className={`mt-3 inline-block rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${successful ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
            {payment.status.replaceAll("_", " ")}
          </span>
        </div>

        <div className="mx-auto mt-7 max-w-xl divide-y">
          {[
            ["Payment reference", payment.payment_number],
            ["Transaction ID", payment.provider_payment_id || "Not available"],
            ["Provider order ID", payment.provider_order_id || "Not available"],
            ["Payment method", payment.payment_method || "Not specified"],
            ["Payment provider", payment.provider || "Not specified"],
            ["Transaction date", date(payment.created_at)],
            ["Paid at", date(payment.paid_at)],
            ["Related order", payment.customer_orders?.order_number || "—"],
            ["Project", payment.customer_orders?.project_name || "—"],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-4 text-sm">
              <span className="text-gray-500">{label}</span>
              <span className="max-w-[60%] break-all text-right font-semibold">
                {value}
              </span>
            </div>
          ))}
        </div>

        {payment.invoice_url && (
          <div className="mt-5 text-center">
            <a
              href={payment.invoice_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#d8ff67] px-5 py-3 text-sm font-bold text-[#171c16]"
            >
              <Download size={16} /> Download invoice
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
