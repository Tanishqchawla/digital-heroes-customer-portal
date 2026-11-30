
export async function getCustomerProofs(
  supabase,
  { search = "", status = "all" } = {}
) {
  let query = supabase
    .from("customer_proofs")
    .select(`
      *,
      customer_orders (
        order_number,
        project_name
      )
    `)
    .order("created_at", { ascending: false });

  if (status !== "all") {
    query = query.eq("status", status);
  }

  if (search.trim()) {
    query = query.ilike("proof_name", `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data || [];
}

export async function getCustomerProofById(supabase, id) {
  const { data, error } = await supabase
    .from("customer_proofs")
    .select(`
      *,
      customer_orders (
        id,
        order_number,
        project_name,
        status
      ),
      customer_designs (
        id,
        name
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function reviewCustomerProof(
  supabase,
  { id, status, comment }
) {
  if (!["approved", "changes_requested"].includes(status)) {
    throw new Error("Invalid proof decision");
  }

  const { data, error } = await supabase
    .from("customer_proofs")
    .update({
      status,
      customer_comment: comment || null,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("status", "pending")
    .select()
    .single();

  if (error) throw error;
  return data;
}
