
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export async function customerLogin(email, password) {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profileError || profile?.role !== "customer") {
    await supabase.auth.signOut();
    throw new Error("This account is not registered as a customer.");
  }

  return data;
}

export async function customerRegister({
  fullName,
  phone,
  email,
  password,
}) {
  const supabase = createSupabaseBrowserClient();

  const redirectUrl = new URL(
    "/login?verified=true",
    window.location.origin
  ).toString();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
      },
      emailRedirectTo: redirectUrl,
    },
  });

  if (error) throw error;

  return data;
}

export async function customerLogout() {
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.auth.signOut();

  if (error) throw error;

  window.location.href = "/login";
}
