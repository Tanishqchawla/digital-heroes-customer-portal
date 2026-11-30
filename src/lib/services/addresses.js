
export async function getCustomerAddresses(supabase) {
  const { data, error } = await supabase
    .from("customer_addresses")
    .select("*")
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createCustomerAddress(supabase, customerId, payload) {
  if (payload.is_default) {
    const { error: resetError } = await supabase
      .from("customer_addresses")
      .update({ is_default: false })
      .eq("customer_id", customerId);

    if (resetError) throw resetError;
  }

  const { data, error } = await supabase
    .from("customer_addresses")
    .insert({
      ...payload,
      customer_id: customerId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCustomerAddress(
  supabase,
  customerId,
  addressId,
  payload
) {
  if (payload.is_default) {
    const { error: resetError } = await supabase
      .from("customer_addresses")
      .update({ is_default: false })
      .eq("customer_id", customerId);

    if (resetError) throw resetError;
  }

  const { data, error } = await supabase
    .from("customer_addresses")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", addressId)
    .eq("customer_id", customerId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCustomerAddress(
  supabase,
  customerId,
  addressId
) {
  const { error } = await supabase
    .from("customer_addresses")
    .delete()
    .eq("id", addressId)
    .eq("customer_id", customerId);

  if (error) throw error;
  return true;
}
