
"use client";

import { useState } from "react";
import Script from "next/script";

export default function PayNowButton({ orderId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);

  async function handlePayment() {
    if (!scriptLoaded || !window.Razorpay) {
      setError("Payment gateway is loading. Please try again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/customer/payments/create-order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to start payment");
      }

      const options = {
        key: result.key,
        amount: result.order.amount,
        currency: result.order.currency,
        name: "Digital Heroes",
        description: "Order payment",
        order_id: result.order.id,
        prefill: {
          name: result.customer.name,
          email: result.customer.email,
        },
        theme: {
          color: "#171c16",
        },
        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await fetch(
              "/api/customer/payments/verify",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(paymentResponse),
              }
            );

            const verifyResult = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyResult.message || "Payment verification failed"
              );
            }

            alert("Payment successful!");

            if (onSuccess) {
              onSuccess(verifyResult);
            } else {
              window.location.reload();
            }
          } catch (err) {
            setError(err.message);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", function (response) {
        setError(
          response.error?.description || "Payment failed. Please try again."
        );
        setLoading(false);
      });

      checkout.open();
    } catch (err) {
      setError(err.message || "Unable to process payment");
      setLoading(false);
    }
  }

  return (
    <div>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
        onError={() => setError("Unable to load Razorpay Checkout")}
      />

      <button
        type="button"
        onClick={handlePayment}
        disabled={loading || !scriptLoaded}
        className="rounded-xl bg-[#171c16] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#30392d] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Please wait..." : "Pay Now"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
