import { useCallback, useEffect, useState } from "react";

type Estado<T> = { dados: T | null; carregando: boolean; erro: Error | null };

/**
 * Carrega dados de uma função assíncrona (normalmente um serviço de src/services).
 * Recarrega quando as dependências mudam; devolve recarregar() para o botão "Tentar de novo".
 */
export function useCarregar<T>(buscar: () => Promise<T>, deps: unknown[] = []) {
  const [estado, setEstado] = useState<Estado<T>>({ dados: null, carregando: true, erro: null });
  const [versao, setVersao] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const buscarMemo = useCallback(buscar, deps);

  useEffect(() => {
    let ativo = true;
    setEstado((e) => ({ ...e, carregando: true, erro: null }));
    buscarMemo()
      .then((dados) => ativo && setEstado({ dados, carregando: false, erro: null }))
      .catch((erro: unknown) => ativo && setEstado({ dados: null, carregando: false, erro: erro instanceof Error ? erro : new Error(String(erro)) }));
    return () => {
      ativo = false;
    };
  }, [buscarMemo, versao]);

  return { ...estado, recarregar: () => setVersao((v) => v + 1), definir: (dados: T) => setEstado({ dados, carregando: false, erro: null }) };
}
