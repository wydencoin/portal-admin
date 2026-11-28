import { config } from "./config";
import { supabase } from "./supabase";

/** Erro da API com o status HTTP (ex.: 409 = saldo ou estoque insuficiente). */
export class ErroApi extends Error {
  readonly status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

/** Chama a API WydenCoin enviando o token do login. */
export async function api<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  const sessao = supabase ? (await supabase.auth.getSession()).data.session : null;
  const ehFormData = init.body instanceof FormData;
  const resp = await fetch(`${config.apiUrl}${caminho}`, {
    ...init,
    headers: {
      ...(ehFormData ? {} : { "Content-Type": "application/json" }),
      Authorization: `Bearer ${sessao?.access_token ?? ""}`,
      ...init.headers,
    },
  });
  if (!resp.ok) {
    let msg = await resp.text();
    try {
      msg = (JSON.parse(msg) as { erro?: string }).erro ?? msg;
    } catch {
      /* corpo não é JSON */
    }
    throw new ErroApi(resp.status, msg || `Erro ${resp.status}`);
  }
  if (resp.status === 204) return undefined as T;
  return resp.json() as Promise<T>;
}

/** Simula a latência da rede nos mocks. */
export function atraso<T>(valor: T, ms = 250): Promise<T> {
  return new Promise((ok) => setTimeout(() => ok(structuredClone(valor)), ms));
}
