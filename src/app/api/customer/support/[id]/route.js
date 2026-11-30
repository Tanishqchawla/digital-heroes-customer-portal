
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCustomerTicketById,
  addCustomerTicketMessage,
} from "@/lib/services/support";

async function authorizeCustomer() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) return { error: "Unauthorized", status: 401 };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "customer") {
    return { error: "Forbidden", status: 403 };
  }

  return { supabase, user };
}

export async function GET(request, { params }) {
  try {
    const auth = await authorizeCustomer();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const { id } = await params;
    const data = await getCustomerTicketById(auth.supabase, id);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    const auth = await authorizeCustomer();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const message = String(body.message || "").trim();

    if (!message || message.length > 5000) {
      return NextResponse.json(
        { success: false, message: "Enter a message (max 5000 characters)" },
        { status: 400 }
      );
    }

    const data = await addCustomerTicketMessage(
      auth.supabase,
      id,
      auth.user.id,
      message
    );

    return NextResponse.json({
      success: true,
      message: "Reply sent successfully",
      data,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 400 }
    );
  }
}
