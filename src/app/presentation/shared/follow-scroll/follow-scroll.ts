/**
 * Suavização das animações presas à rolagem (o pôr do sol da página principal e a noite das Contribuições):
 * o valor mostrado segue o da rolagem com um pequeno atraso, para cada passo da roda do mouse virar um
 * deslizar contínuo.
 * - `followS`: tempo de resposta (s); quanto maior, mais macio e mais atrasado.
 * - `snapAt`: abaixo dessa diferença, o valor encosta de vez no da rolagem (e o loop pode parar).
 */
const FOLLOW_SCROLL = { followS: 0.3, snapAt: 0.0005 } as const;

/** Próximo valor mostrado, dado o atual, o da rolagem e o tempo do frame (s). */
export function followScroll(current: number, target: number, dt: number): number {
  const gap = target - current;
  if (Math.abs(gap) < FOLLOW_SCROLL.snapAt) return target;
  return current + gap * (1 - Math.exp(-dt / FOLLOW_SCROLL.followS));
}
