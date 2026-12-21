/* Regra pura do limite de tentativas (testada em tests/unit). */
export const MAX_FAILURES = 5;
export const WINDOW_MINUTES = 15;

/**
 * Bloqueia após MAX_FAILURES falhas consecutivas na janela.
 * Um login bem-sucedido zera a contagem.
 * `attempts` em ordem decrescente de data.
 */
export function lockoutRemainingMs(
  attempts: { success: boolean; at: Date }[],
  now: Date = new Date(),
): number {
  const windowStart = now.getTime() - WINDOW_MINUTES * 60_000;
  const failures: Date[] = [];
  for (const a of attempts) {
    if (a.at.getTime() < windowStart) break;
    if (a.success) break;
    failures.push(a.at);
  }
  if (failures.length < MAX_FAILURES) return 0;
  const oldestRelevant = failures[MAX_FAILURES - 1];
  return Math.max(0, oldestRelevant.getTime() + WINDOW_MINUTES * 60_000 - now.getTime());
}
