
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCustomerOrderById } from "@/lib/services/orders";

export async function GET(request, { params }) {
  try {
    const supabase = await createSupabaseServerClient();
    const { id } = await params;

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

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "customer") {
      return NextResponse.json(
        { success: false, message: "Customer access only" },
        { status: 403 }
      );
    }

    const order = await getCustomerOrderById(supabase, id);

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Customer order details API error:", error);

    return NextResponse.json(
      { success: false, message: error.message || "Order not found" },
      { status: 404 }
    );
  }
}
