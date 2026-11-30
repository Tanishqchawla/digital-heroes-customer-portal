
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCustomerProofs } from "@/lib/services/proofs";

export async function GET(request) {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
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

    const proofs = await getCustomerProofs(supabase, {
      search: params.get("search") || "",
      status: params.get("status") || "all",
    });

    return NextResponse.json({
      success: true,
      data: proofs,
    });
  } catch (error) {
    console.error("Proof listing error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
