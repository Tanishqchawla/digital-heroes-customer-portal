
export async function getCustomerProfile(supabase, userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateCustomerProfile(supabase, userId, payload) {
  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: payload.full_name,
      phone: payload.phone,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select("id, full_name, phone, role, created_at")
    .single();

  if (error) throw error;
  return data;
}
