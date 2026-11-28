import { useEffect, useRef, useState } from "react";
import { Aviso, Botao } from "../ui";
import { BarcodeDetectorNativo } from "../../lib/camera";
import "./dominio.css";

/** Abre a câmera traseira e devolve o primeiro QR code lido. */
export function LeitorQr({ aoLer, aoFechar }: { aoLer: (codigo: string) => void; aoFechar: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!BarcodeDetectorNativo) return;
    let ativo = true;
    let stream: MediaStream | null = null;
    const detector = new BarcodeDetectorNativo({ formats: ["qr_code"] });

    async function iniciar() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        while (ativo && video.current) {
          const achados = await detector.detect(video.current).catch(() => []);
          if (achados[0]?.rawValue) {
            aoLer(achados[0].rawValue);
            return;
          }
          await new Promise((ok) => setTimeout(ok, 250));
        }
      } catch {
        setErro("Não foi possível abrir a câmera. Verifique a permissão ou digite o código.");
      }
    }
    iniciar();
    return () => {
      ativo = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [aoLer]);

  return (
    <div className="pilha">
      {erro ? (
        <Aviso tom="erro">{erro}</Aviso>
      ) : (
        <div className="leitor-qr">
          <video ref={video} muted playsInline aria-label="Câmera para ler o QR code do voucher" />
          <span className="leitor-qr__mira" aria-hidden="true" />
        </div>
      )}
      <Botao variante="secundario" onClick={aoFechar}>Fechar câmera</Botao>
    </div>
  );
}
