import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const config = {
  orders: { table: "customer_orders", select: "*,customer_order_items(*)", readOnly: true },
  designs: { table: "customer_designs", select: "*" },
  proofs: { table: "customer_proofs", select: "*,customer_orders(order_number,title)" },
  payments: { table: "customer_payments", select: "*,customer_orders(order_number,title)", readOnly: true },
  addresses: { table: "customer_addresses", select: "*" },
  support: { table: "customer_support_tickets", select: "*" },
};
const json = (data, status = 200) => NextResponse.json(data, { status });

async function getCustomer() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { supabase, error: "Unauthorized", status: 401 };
  const { data: profile, error: profileError } = await supabase.from("profiles").select("id,full_name,phone,role").eq("id", user.id).single();
  if (profileError || profile?.role !== "customer") return { supabase, error: "Customer account required", status: 403 };
  return { supabase, user, profile };
}

export async function GET(request, { params }) {
  const { resource } = await params;
  const auth = await getCustomer();
  if (auth.error) return json({ error: auth.error }, auth.status);
  const { supabase, user, profile } = auth;

  if (resource === "profile") return json({ profile, user: { id: user.id, email: user.email } });
  if (resource === "dashboard") {
    const [orders, designs, proofs, payments] = await Promise.all([
      supabase.from("customer_orders").select("id,status,total,created_at,order_number,title").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("customer_designs").select("id,status").eq("customer_id", user.id),
      supabase.from("customer_proofs").select("id,status,proof_name,created_at").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("customer_payments").select("amount,status").eq("customer_id", user.id),
    ]);
    const errors = [orders, designs, proofs, payments].filter(x => x.error);
    if (errors.length) return json({ error: errors[0].error.message }, 500);
    const paid = payments.data.filter(p => p.status?.toLowerCase() === "paid").reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return json({ stats: { totalOrders: orders.data.length, inProgress: orders.data.filter(o => !["Delivered", "Cancelled"].includes(o.status)).length, savedDesigns: designs.data.length, totalSpent: paid }, orders: orders.data.slice(0, 5), proofs: proofs.data.filter(p => p.status === "Awaiting your approval").slice(0, 5) });
  }
  const cfg = config[resource];
  if (!cfg) return json({ error: "Unknown resource" }, 404);
  let query = supabase.from(cfg.table).select(cfg.select).eq("customer_id", user.id).order("created_at", { ascending: false });
  const id = request.nextUrl.searchParams.get("id");
  if (id) query = query.eq("id", id).single();
  const { data, error } = await query;
  if (error) return json({ error: error.message }, 400);
  return json({ data });
}

export async function POST(request, { params }) {
  const { resource } = await params;
  const auth = await getCustomer();
  if (auth.error) return json({ error: auth.error }, auth.status);
  const { supabase, user } = auth;
  const cfg = config[resource];
  if (!cfg || cfg.readOnly || !["designs", "addresses", "support"].includes(resource)) return json({ error: "Create not allowed" }, 405);
  const body = await request.json();
  let payload;
if (resource === "designs") {
  payload = {
    customer_id: user.id,
    name: body.name,
    design_type: body.design_type || null,
    status: body.status || "Uploaded",
    file_path: body.file_path || null,
    preview_url: body.preview_url || null,
    metadata: body.metadata || {},
  };
}  if (resource === "addresses") payload = { customer_id: user.id, label: body.label || "Home", recipient_name: body.recipient_name, phone: body.phone, address_line1: body.address_line1, address_line2: body.address_line2 || null, city: body.city, state: body.state, postal_code: body.postal_code, country: body.country || "India", is_default: !!body.is_default };
  if (resource === "support") payload = { customer_id: user.id, subject: body.subject, message: body.message, priority: body.priority || "Normal" };
  if (Object.values(payload).some(v => v === undefined || v === "")) return json({ error: "Please fill all required fields" }, 400);
  const { data, error } = await supabase.from(cfg.table).insert(payload).select("*").single();
  if (error) return json({ error: error.message }, 400);
  return json({ data }, 201);
}

export async function PATCH(request, { params }) {
  const { resource } = await params;
  const auth = await getCustomer();
  if (auth.error) return json({ error: auth.error }, auth.status);
  const { supabase, user } = auth;
  const body = await request.json();
  const id = body.id;
  if (resource === "profile") {
    const updates = { full_name: body.full_name, phone: body.phone, updated_at: new Date().toISOString() };
    Object.keys(updates).forEach(k => updates[k] === undefined && delete updates[k]);
    const { data, error } = await supabase.from("profiles").update(updates).eq("id", user.id).select("id,full_name,phone,role").single();
    if (error) return json({ error: error.message }, 400);
    return json({ data });
  }
  if (!id) return json({ error: "Record id is required" }, 400);
  let table, updates;
  if (resource === "addresses") { table = "customer_addresses"; updates = { label: body.label, recipient_name: body.recipient_name, phone: body.phone, address_line1: body.address_line1, address_line2: body.address_line2, city: body.city, state: body.state, postal_code: body.postal_code, country: body.country, is_default: body.is_default, updated_at: new Date().toISOString() }; }
  else if (resource === "designs") { table = "customer_designs"; updates = { name: body.name, design_type: body.design_type, status: body.status, metadata: body.metadata, updated_at: new Date().toISOString() }; }
  else if (resource === "proofs") { table = "customer_proofs"; updates = { status: body.status, customer_comment: body.customer_comment, reviewed_at: new Date().toISOString() }; if (!["Approved", "Changes Requested"].includes(updates.status)) return json({ error: "Invalid proof action" }, 400); }
  else return json({ error: "Update not allowed" }, 405);
  Object.keys(updates).forEach(k => updates[k] === undefined && delete updates[k]);
  const { data, error } = await supabase.from(table).update(updates).eq("id", id).eq("customer_id", user.id).select("*").single();
  if (error) return json({ error: error.message }, 400);
  return json({ data });
}

export async function DELETE(request, { params }) {
  const { resource } = await params;
  const auth = await getCustomer();
  if (auth.error) return json({ error: auth.error }, auth.status);
  if (!["addresses", "designs"].includes(resource)) return json({ error: "Delete not allowed" }, 405);
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return json({ error: "Record id is required" }, 400);
  const table = resource === "addresses" ? "customer_addresses" : "customer_designs";
  const { error } = await auth.supabase.from(table).delete().eq("id", id).eq("customer_id", auth.user.id);
  if (error) return json({ error: error.message }, 400);
  return json({ success: true });
}
