import { config } from "../lib/config";
import { supabase } from "../lib/supabase";

/** E-mail e senha (Supabase Auth). O domínio também fica atrás do Cloudflare Access. */
export async function entrar(email: string, senha: string): Promise<void> {
  if (config.usarMock) return;
  if (!supabase) throw new Error("Supabase não configurado. Preencha o .env.local.");
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) throw new Error(error.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : error.message);
}

export async function recuperarSenha(email: string): Promise<void> {
  if (config.usarMock) return;
  if (!supabase) throw new Error("Supabase não configurado.");
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
  if (error) throw error;
}

export async function sair(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
}
