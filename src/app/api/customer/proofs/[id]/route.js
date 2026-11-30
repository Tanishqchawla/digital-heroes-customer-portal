
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCustomerProofById,
  reviewCustomerProof,
} from "@/lib/services/proofs";

export async function GET(request, { params }) {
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

    const { id } = await params;
    const proof = await getCustomerProofById(supabase, id);

    return NextResponse.json({ success: true, data: proof });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message || "Proof not found" },
      { status: 404 }
    );
  }
}

export async function PATCH(request, { params }) {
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

    const { id } = await params;
    const body = await request.json();

    if (!["approved", "changes_requested"].includes(body.status)) {
      return NextResponse.json(
        { success: false, message: "Invalid decision" },
        { status: 400 }
      );
    }

    if (
      body.status === "changes_requested" &&
      !body.comment?.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Please describe the changes required." },
        { status: 400 }
      );
    }

    const proof = await reviewCustomerProof(supabase, {
      id,
      status: body.status,
      comment: body.comment?.trim() || "",
    });

    return NextResponse.json({
      success: true,
      message: "Proof review submitted successfully.",
      data: proof,
    });
  } catch (error) {
    console.error("Proof review error:", error);

    return NextResponse.json(
      { success: false, message: error.message || "Unable to submit review" },
      { status: 400 }
    );
  }
}
