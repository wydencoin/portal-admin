import type { CSSProperties } from "react";

/** Largura mínima das colunas da classe .grade (ex.: gradeMin(240)). */
export function gradeMin(px: number, extra: CSSProperties = {}): CSSProperties {
  return { ["--grade-min" as string]: `${px}px`, ...extra };
}
