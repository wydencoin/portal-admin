import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "./config";

/**
 * Cliente do Supabase Auth. Fica null no modo mock (sem URL/chave),
 * para o portal abrir mesmo sem projeto configurado.
 * Chave pública (anon); a service role NUNCA vai para o front.
 */
export const supabase: SupabaseClient | null =
  config.supabaseUrl && config.supabaseAnonKey ? createClient(config.supabaseUrl, config.supabaseAnonKey) : null;
