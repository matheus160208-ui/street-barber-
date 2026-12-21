/** Configuração da demonstração privada (lida no servidor / proxy). */
export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}

export function demoExpiresAt(): Date | null {
  const raw = process.env.DEMO_EXPIRES_AT;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const DEMO_COOKIE = "street_demo";
