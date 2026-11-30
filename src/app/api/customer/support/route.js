
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCustomerTickets,
  createCustomerTicket,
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

export async function GET() {
  try {
    const auth = await authorizeCustomer();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const data = await getCustomerTickets(auth.supabase, auth.user.id);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await authorizeCustomer();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const body = await request.json();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const allowedCategories = [
      "general",
      "order",
      "payment",
      "design",
      "delivery",
      "technical",
    ];

    const category = allowedCategories.includes(body.category)
      ? body.category
      : "general";

    if (!subject || !message) {
      return NextResponse.json(
        { success: false, message: "Subject and message are required" },
        { status: 400 }
      );
    }

    if (subject.length > 150 || message.length > 5000) {
      return NextResponse.json(
        { success: false, message: "Subject or message is too long" },
        { status: 400 }
      );
    }

    const data = await createCustomerTicket(auth.supabase, auth.user.id, {
      subject,
      category,
      message,
    });

    return NextResponse.json(
      { success: true, message: "Support ticket created", data },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
