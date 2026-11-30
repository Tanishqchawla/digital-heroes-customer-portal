
export async function getCustomerTickets(supabase, customerId) {
  const { data, error } = await supabase
    .from("customer_support_tickets")
    .select("*")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getCustomerTicketById(supabase, ticketId) {
  const { data, error } = await supabase
    .from("customer_support_tickets")
    .select("*")
    .eq("id", ticketId)
    .single();

  if (error) throw error;

  const { data: messages, error: messageError } = await supabase
    .from("customer_support_messages")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });

  if (messageError) throw messageError;

  return { ...data, messages: messages || [] };
}

export async function createCustomerTicket(supabase, customerId, payload) {
  const ticketNumber = `DH-${Date.now()}`;

  const { data, error } = await supabase
    .from("customer_support_tickets")
    .insert({
      customer_id: customerId,
      ticket_number: ticketNumber,
      subject: payload.subject,
      category: payload.category,
      description: payload.message,
    })
    .select("*")
    .single();

  if (error) throw error;

  const { error: messageError } = await supabase
    .from("customer_support_messages")
    .insert({
      ticket_id: data.id,
      sender_id: customerId,
      sender_role: "customer",
      message: payload.message,
    });

  if (messageError) throw messageError;

  return data;
}

export async function addCustomerTicketMessage(
  supabase,
  ticketId,
  customerId,
  message
) {
  const { data: ticket, error: ticketError } = await supabase
    .from("customer_support_tickets")
    .select("id, status")
    .eq("id", ticketId)
    .single();

  if (ticketError) throw ticketError;

  if (["resolved", "closed"].includes(ticket.status)) {
    throw new Error("This ticket is already closed");
  }

  const { data, error } = await supabase
    .from("customer_support_messages")
    .insert({
      ticket_id: ticketId,
      sender_id: customerId,
      sender_role: "customer",
      message,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}
