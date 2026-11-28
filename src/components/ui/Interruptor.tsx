/** Liga/desliga acessível (role="switch"). */
export function Interruptor({ ligado, aoMudar, rotulo, desabilitado }: { ligado: boolean; aoMudar: (v: boolean) => void; rotulo: string; desabilitado?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={ligado} aria-label={rotulo} className="interruptor"
      disabled={desabilitado} onClick={() => aoMudar(!ligado)} />
  );
}
