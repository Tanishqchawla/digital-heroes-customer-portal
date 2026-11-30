
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  updateCustomerAddress,
  deleteCustomerAddress,
} from "@/lib/services/addresses";

async function getCustomer(supabase) {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return profile?.role === "customer" ? user : null;
}

const fields = [
  "full_name",
  "phone",
  "address_line1",
  "address_line2",
  "landmark",
  "city",
  "state",
  "pincode",
  "country",
  "address_type",
  "is_default",
];

function pickFields(body) {
  return Object.fromEntries(
    fields
      .filter((key) => body[key] !== undefined)
      .map((key) => [key, body[key]])
  );
}

export async function PATCH(request, { params }) {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCustomer(supabase);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const payload = pickFields(body);

    if (
      (payload.pincode !== undefined && !/^[0-9]{6}$/.test(payload.pincode)) ||
      (payload.full_name !== undefined && !payload.full_name.trim()) ||
      (payload.phone !== undefined && !/^[0-9+()\-\s]{7,16}$/.test(payload.phone))
    ) {
      return NextResponse.json(
        { success: false, message: "Please check the address fields." },
        { status: 400 }
      );
    }

    if (
      payload.address_type !== undefined &&
      !["home", "office", "other"].includes(payload.address_type)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid address type." },
        { status: 400 }
      );
    }

    const address = await updateCustomerAddress(
      supabase,
      user.id,
      id,
      payload
    );

    return NextResponse.json({ success: true, data: address });
  } catch (error) {
    console.error("Address PATCH error:", error);

    return NextResponse.json(
      { success: false, message: error.message || "Unable to update address" },
      { status: 400 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCustomer(supabase);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    await deleteCustomerAddress(supabase, user.id, id);

    return NextResponse.json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    console.error("Address DELETE error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 400 }
    );
  }
}
    