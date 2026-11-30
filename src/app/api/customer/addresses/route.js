
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCustomerAddresses,
  createCustomerAddress,
} from "@/lib/services/addresses";

async function getCustomer(supabase) {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "customer") return null;

  return user;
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

function validateAddress(body) {
  if (
    !body.full_name?.trim() ||
    !body.phone?.trim() ||
    !body.address_line1?.trim() ||
    !body.city?.trim() ||
    !body.state?.trim() ||
    !body.pincode?.trim()
  ) {
    return "Please fill all required address fields.";
  }

  if (!/^[0-9]{6}$/.test(body.pincode.trim())) {
    return "Enter a valid 6-digit PIN code.";
  }

  if (!/^[0-9+()\-\s]{7,16}$/.test(body.phone.trim())) {
    return "Enter a valid phone number.";
  }

  if (!["home", "office", "other"].includes(body.address_type || "home")) {
    return "Invalid address type.";
  }

  return null;
}

function pickFields(body) {
  return Object.fromEntries(
    fields
      .filter((key) => body[key] !== undefined)
      .map((key) => [key, body[key]])
  );
}

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCustomer(supabase);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Customer authentication required" },
        { status: 401 }
      );
    }

    const addresses = await getCustomerAddresses(supabase);

    return NextResponse.json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    console.error("Addresses GET error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCustomer(supabase);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Customer authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validationError = validateAddress(body);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 }
      );
    }

    const address = await createCustomerAddress(
      supabase,
      user.id,
      {
        ...pickFields(body),
        address_type: body.address_type || "home",
        country: body.country || "India",
      }
    );

    return NextResponse.json(
      { success: true, data: address },
      { status: 201 }
    );
  } catch (error) {
    console.error("Addresses POST error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
