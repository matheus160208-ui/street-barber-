import type { ZodError } from "zod";

export type ActionState = { ok: boolean; message: string; at?: number } | null;

export const ok = (message: string): ActionState => ({ ok: true, message, at: Date.now() });
export const fail = (message: string): ActionState => ({ ok: false, message, at: Date.now() });

export function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export function bool(fd: FormData, key: string): boolean {
  const v = fd.get(key);
  return v === "on" || v === "true" || v === "1";
}

export function intOrNull(fd: FormData, key: string): number | null {
  const v = str(fd, key).trim();
  if (v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : NaN;
}

export function zodMessage(error: ZodError): string {
  const first = error.issues[0];
  if (!first) return "Dados inválidos.";
  const field = first.path.join(".");
  return field ? `${field}: ${first.message}` : first.message;
}

export function file(fd: FormData, key: string): File | null {
  const v = fd.get(key);
  return v instanceof File && v.size > 0 ? v : null;
}
