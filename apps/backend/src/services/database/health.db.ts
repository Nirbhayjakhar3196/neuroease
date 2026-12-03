import { getSupabaseAdmin, isSupabaseConfigured } from "../../config/database";

export async function checkDatabaseHealth(): Promise<{ connected: boolean; detail?: string }> {
  if (!isSupabaseConfigured()) {
    return { connected: false, detail: "Supabase environment variables are not configured" };
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("profiles").select("id").limit(1);

  if (error) {
    return { connected: false, detail: error.message };
  }

  return { connected: true };
}
