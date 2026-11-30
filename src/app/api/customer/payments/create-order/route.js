
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { razorpay } from "@/lib/services/razorpay";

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
      .select("id, role, full_name")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const orderId = body.orderId;

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Order ID is required" },
        { status: 400 }
      );
    }

    // Fetch only the logged-in customer's order
    const { data: order, error: orderError } = await supabase
      .from("customer_orders")
      .select("id, order_number, total, payment_status")
      .eq("id", orderId)
      .eq("customer_id", user.id)
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    if (order.payment_status === "paid") {
      return NextResponse.json(
        { success: false, message: "This order is already paid" },
        { status: 409 }
      );
    }

    const amountPaise = Math.round(Number(order.total) * 100);

    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid order amount" },
        { status: 400 }
      );
    }

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `DH-${order.order_number}`.slice(0, 40),
      notes: {
        customer_id: user.id,
        customer_order_id: order.id,
        order_number: order.order_number,
      },
    });

    const admin = createSupabaseAdminClient();

    // Reuse existing pending transaction if available
    const { data: existingPayment, error: lookupError } = await admin
      .from("customer_payments")
      .select("id")
      .eq("order_id", order.id)
      .eq("customer_id", user.id)
      .eq("status", "pending")
      .maybeSingle();

    if (lookupError) throw lookupError;

    const paymentPayload = {
      customer_id: user.id,
      order_id: order.id,
      payment_number: `PAY-${Date.now()}`,
      amount: Number(order.total),
      currency: "INR",
      status: "pending",
      payment_method: "Razorpay",
      provider: "razorpay",
      provider_order_id: razorpayOrder.id,
      provider_payment_id: null,
      paid_at: null,
      metadata: {
        order_number: order.order_number,
        razorpay_order_id: razorpayOrder.id,
      },
    };

    let paymentError;

    if (existingPayment) {
      const { error } = await admin
        .from("customer_payments")
        .update(paymentPayload)
        .eq("id", existingPayment.id)
        .eq("customer_id", user.id);

      paymentError = error;
    } else {
      const { error } = await admin
        .from("customer_payments")
        .insert(paymentPayload);

      paymentError = error;
    }

    if (paymentError) throw paymentError;

    return NextResponse.json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
      customer: {
        name: profile.full_name || "",
        email: user.email || "",
      },
    });
  } catch (error) {
    console.error("Razorpay create order error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Payment initialization failed",
      },
      { status: 500 }
    );
  }
}
