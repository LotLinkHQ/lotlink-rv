import { SupabaseClient } from "@supabase/supabase-js";

export type UserRole = "buyer" | "dealer" | "admin";

export async function getUserRole(supabase: SupabaseClient): Promise<UserRole | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return (profile?.role as UserRole) || "buyer";
}
