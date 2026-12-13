
import { createClient } from "./supabase";

export async function checkAdmin() {
  const supabase = createClient();

  const { data: auth, error: authError } =
    await supabase.auth.getUser();

  if (authError || !auth.user) {
    return { isAdmin: false, user: null };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .maybeSingle();

  if (error) {
    return { isAdmin: false, user: auth.user };
  }

  return {
    isAdmin: profile?.role === "admin",
    user: auth.user
  };
}
