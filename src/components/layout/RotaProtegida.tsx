import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { config } from "../../lib/config";
import { supabase } from "../../lib/supabase";
import { caminhos } from "../../routes/caminhos";

/** Só mostra o conteúdo com sessão ativa no Supabase. No modo mock, libera direto. */
export function RotaProtegida({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Session | null | undefined>(config.usarMock ? null : undefined);

  useEffect(() => {
    if (config.usarMock || !supabase) return;
    supabase.auth.getSession().then(({ data }) => setSessao(data.session));
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSessao(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (config.usarMock) return <>{children}</>;
  if (!supabase) return <Navigate to={caminhos.login} replace />;
  if (sessao === undefined) return null;
  if (!sessao) return <Navigate to={caminhos.login} replace />;
  return <>{children}</>;
}
