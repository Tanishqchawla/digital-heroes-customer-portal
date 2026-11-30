
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  razorpay,
  verifyRazorpaySignature,
} from "@/lib/services/razorpay";

export async function POST(request) {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment verification details missing",
        },
        { status: 400 }
      );
    }

    // Verify Razorpay signature
    const valid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!valid) {
      return NextResponse.json(
        { success: false, message: "Invalid payment signature" },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();

    // Find payment belonging to logged-in customer
    const { data: payment, error: paymentError } = await admin
      .from("customer_payments")
      .select("id, customer_id, order_id, amount, currency, status")
      .eq("provider_order_id", razorpay_order_id)
      .eq("customer_id", user.id)
      .single();

    if (paymentError || !payment) {
      return NextResponse.json(
        { success: false, message: "Payment record not found" },
        { status: 404 }
      );
    }

    if (payment.status === "paid") {
      return NextResponse.json({
        success: true,
        message: "Payment already verified",
      });
    }

    // Fetch actual payment from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.status !== "captured" ||
      razorpayPayment.amount !== Math.round(Number(payment.amount) * 100) ||
      razorpayPayment.currency !== payment.currency
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Payment is not captured or payment amount does not match",
        },
        { status: 400 }
      );
    }

    // Update payment transaction
    const { error: updateError } = await admin
      .from("customer_payments")
      .update({
        status: "paid",
        provider_payment_id: razorpay_payment_id,
        payment_method: razorpayPayment.method || "Razorpay",
        paid_at: new Date().toISOString(),
        metadata: {
          verified: true,
          razorpay_payment_id,
          razorpay_order_id,
          payment_method: razorpayPayment.method,
        },
      })
      .eq("id", payment.id)
      .eq("customer_id", user.id);

    if (updateError) throw updateError;

    // Update linked customer order
    const { error: orderUpdateError } = await admin
      .from("customer_orders")
      .update({
        payment_status: "paid",
      })
      .eq("id", payment.order_id)
      .eq("customer_id", user.id);

    if (orderUpdateError) throw orderUpdateError;

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
    });
  } catch (error) {
    console.error("Razorpay verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Payment verification failed",
      },
      { status: 500 }
    );
  }
}
