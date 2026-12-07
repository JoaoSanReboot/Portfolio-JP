import { ContributionsActivity } from '@domain/entities/contributions';

/*
 * Configuração do capítulo "Contribuições": o anoitecer, o céu e as contas sobre a atividade.
 * Os tamanhos e cores das estrelas ficam no CSS de parts/star-sky.
 */

/**
 * Anoitecer: enquanto o sol da página principal se põe, a seção sai do entardecer para a noite e a lua sobe
 * até o lugar dela. Termina quando o topo da seção subiu `span` da altura da tela (1 = chegou ao topo), no
 * mesmo ritmo da página principal saindo. As cores e a distância da subida ficam no CSS.
 */
export const NIGHTFALL = { span: 1 } as const;

/**
 * Céu: colunas (semanas do ano) e duração (s) da varredura que acende as estrelas, de janeiro a dezembro. Ela
 * começa quando o topo da seção chega ao topo da tela (a seção ocupa a tela; `startPx` de folga para o
 * arredondamento da rolagem), devagar no começo e no fim (`easeInOut`).
 * - `fadeWeeks`: cada estrela acende aos poucos, ao longo da passagem de tantas colunas.
 * - `spreadWeeks`: atraso solto de cada estrela (até tantas colunas), para o céu não acender em fila.
 * Os dois chegam ao CSS de parts/star-sky pelo componente.
 */
export const SKY = { weeks: 53, sweepS: 4.2, startPx: 1, fadeWeeks: 6, spreadWeeks: 4 } as const;

/**
 * Contador do total: começa com a varredura e conta de um em um até o total em `countS` (um pouco mais que a
 * varredura), num ritmo constante que desacelera no fim (`easeOut`). Cada número novo sobe do pé da linha e
 * aparece em `tickS`.
 */
export const COUNTER = { countS: 6, tickS: 0.25 } as const;

/** Curva do contador: rápida no começo e devagar no fim (0 a 1 → 0 a 1). */
export function easeOut(t: number): number {
  return Math.sin((Math.PI / 2) * t);
}

/** Curva da varredura: começa e termina devagar (0 a 1 → 0 a 1). */
export function easeInOut(t: number): number {
  return (1 - Math.cos(Math.PI * t)) / 2;
}

/** Um dia do ano no céu. */
export interface SkyDay {
  /** Posição a partir de 1º de janeiro. */
  readonly index: number;
  /** Coluna (semana) em que a estrela fica; a semana começa no domingo. */
  readonly week: number;
  /** Linha: dia da semana, de 0 (domingo) a 6. */
  readonly weekday: number;
  /** Contribuições, ou `null` se o dia ainda está por vir. */
  readonly count: number | null;
  /** Brilho, de 0 a 4. */
  readonly level: number;
  /** Data por extenso ("12 de mar. de 2026"). */
  readonly label: string;
  /** Atraso próprio da estrela ao acender (0 a 1): fixo por dia, para o céu não acender em fila. */
  readonly offset: number;
}

// =====================================================================================
// Contas
// =====================================================================================

/** Todos os dias do ano, com a coluna e a linha de cada um. Datas em UTC, para não pular dia com o fuso. */
export function skyDays(activity: ContributionsActivity): SkyDay[] {
  const { ano, contagens, niveis } = activity;
  const firstWeekday = new Date(Date.UTC(ano, 0, 1)).getUTCDay();
  const length = (Date.UTC(ano + 1, 0, 1) - Date.UTC(ano, 0, 1)) / 86_400_000;
  return Array.from({ length }, (_, index) => ({
    index,
    week: Math.floor((index + firstWeekday) / 7),
    weekday: (index + firstWeekday) % 7,
    count: index < contagens.length ? contagens[index] : null,
    level: niveis[index] ?? 0,
    label: new Date(Date.UTC(ano, 0, 1 + index)).toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }),
    offset: scatter(index),
  }));
}

/** Número entre 0 e 1 que parece sorteado, mas é sempre o mesmo para o mesmo dia. */
function scatter(index: number): number {
  const x = Math.sin(index * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** "jan 2026" e "dez 2026", para as pontas do céu. */
export function monthLabel(year: number, month: number): string {
  const name = new Date(Date.UTC(year, month, 1)).toLocaleDateString('pt-BR', {
    month: 'short',
    timeZone: 'UTC',
  });
  return `${name.replace('.', '')} ${year}`;
}

/** Limita `value` ao intervalo [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
