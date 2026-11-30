
export async function getCustomerPayments(
  supabase,
  { search = "", status = "all", page = 1, limit = 10 } = {}
) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("customer_payments")
    .select(`
      *,
      customer_orders (
        order_number,
        project_name
      )
    `, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status !== "all") {
    query = query.eq("status", status);
  }

  if (search.trim()) {
    const term = search.trim().replace(/[,%()]/g, "");
    query = query.ilike("payment_number", `%${term}%`);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    payments: data || [],
    total: count || 0,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit),
  };
}

export async function getCustomerPaymentById(supabase, id) {
  const { data, error } = await supabase
    .from("customer_payments")
    .select(`
      *,
      customer_orders (
        id,
        order_number,
        project_name,
        status
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}
