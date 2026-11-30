
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCustomerPayments } from "@/lib/services/payments";

export async function GET(request) {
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

    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 10));

    const result = await getCustomerPayments(supabase, {
      search: params.get("search") || "",
      status: params.get("status") || "all",
      page,
      limit,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Payments API error:", error);

    return NextResponse.json(
      { success: false, message: error.message || "Unable to fetch payments" },
      { status: 500 }
    );
  }
}
