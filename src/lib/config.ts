/**
 * Configuração lida do .env (veja .env.example).
 * VITE_USAR_MOCK=true faz as telas usarem os dados de exemplo de src/mocks,
 * sem API nem Supabase — útil enquanto as rotas da API devolvem 501.
 */
export const config = {
  apiUrl: import.meta.env.VITE_API_URL ?? "",
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "",
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
  usarMock: import.meta.env.VITE_USAR_MOCK === "true",
};
