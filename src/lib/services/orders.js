
export async function getCustomerOrders(
  supabase,
  { search = "", status = "", page = 1, limit = 10 } = {}
) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("customer_orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  if (search.trim()) {
    const term = search.trim().replace(/[,%()]/g, "");
    query = query.or(
      `order_number.ilike.%${term}%,project_name.ilike.%${term}%`
    );
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return {
    orders: data || [],
    total: count || 0,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit),
  };
}

export async function getCustomerOrderById(supabase, orderId) {
  const { data: order, error } = await supabase
    .from("customer_orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (error) throw error;

  const { data: items, error: itemsError } = await supabase
    .from("customer_order_items")
    .select("*")
    .eq("order_id", orderId);

  if (itemsError) throw itemsError;

  return {
    ...order,
    items: items || [],
  };
}
