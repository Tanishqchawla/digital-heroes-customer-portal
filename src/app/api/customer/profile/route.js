
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCustomerProfile,
  updateCustomerProfile,
} from "@/lib/services/profile";

async function getAuthorizedCustomer() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { error: "Unauthorized", status: 401 };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "customer") {
    return { error: "Forbidden", status: 403 };
  }

  return { supabase, user };
}

export async function GET() {
  try {
    const auth = await getAuthorizedCustomer();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const data = await getCustomerProfile(auth.supabase, auth.user.id);

   return NextResponse.json({
  success: true,
  data,
  email: auth.user.email || "",
});
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const auth = await getAuthorizedCustomer();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const body = await request.json();

    const full_name = String(body.full_name || "").trim();
    const phone = String(body.phone || "").trim();

    if (!full_name) {
      return NextResponse.json(
        { success: false, message: "Full name is required" },
        { status: 400 }
      );
    }

    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid 10-digit phone number" },
        { status: 400 }
      );
    }

    const data = await updateCustomerProfile(auth.supabase, auth.user.id, {
      full_name,
      phone,
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
