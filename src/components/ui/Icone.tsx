const caminhos = {
  inicio: "M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  lista: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  estrela: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  presente: "M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5z",
  ingresso: "M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM14 6v12",
  enviar: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  ok: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM8.5 12.5l2.5 2.5 4.5-5",
  folha: "M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7",
  ajustes: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4",
  sair: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2",
  seta: "M5 12h14M13 6l6 6-6 6",
  voltar: "M19 12H5M11 6l-6 6 6 6",
  relogio: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  alerta: "M12 4 2 20h20zM12 10v4M12 17h.01",
  email: "M3 6h18v12H3zM3 7l9 6 9-6",
  cadeado: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  mais: "M12 5v14M5 12h14",
  busca: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM20 20l-4-4",
  editar: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  arquivo: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6",
  fechar: "M6 6l12 12M18 6 6 18",
  pessoas: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 6v1",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01",
  corrente: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
} as const;

export type NomeIcone = keyof typeof caminhos;

type Props = { nome: NomeIcone; tamanho?: number; cor?: string; className?: string };

/** Ícone de traço (24×24). Decorativo: sempre aria-hidden; dê nome ao botão que o contém. */
export function Icone({ nome, tamanho = 18, cor = "currentColor", className }: Props) {
  return (
    <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke={cor}
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }} className={className}>
      <path d={caminhos[nome]} />
    </svg>
  );
}
