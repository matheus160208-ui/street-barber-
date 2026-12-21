/* Funções puras (sem dependências de Next) — cobertas por testes em tests/unit. */

export function whatsappLink(number: string, message?: string): string {
  const digits = number.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function instagramLink(handle: string): string {
  return `https://www.instagram.com/${handle.replace(/^@/, "")}/`;
}

export type AddressLike = {
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
  confirmed: boolean;
};

/** Endereço só é exibido quando confirmado no painel e com rua preenchida. */
export function isAddressPublishable(a: AddressLike): boolean {
  return a.confirmed && a.street.trim().length > 0 && a.city.trim().length > 0;
}

export function formatAddress(a: AddressLike): string {
  const line1 = [a.street, a.number].filter(Boolean).join(", ");
  const line2 = [a.complement, a.district].filter(Boolean).join(" — ");
  const line3 = [a.city, a.state].filter(Boolean).join(" - ");
  return [line1, line2, line3, a.postalCode ? `CEP ${a.postalCode}` : ""]
    .filter(Boolean)
    .join(", ");
}

export function mapsDirectionsLink(a: AddressLike): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(formatAddress(a))}`;
}

export function mapsEmbedSrc(a: AddressLike): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(formatAddress(a))}&output=embed`;
}

export function formatPrice(cents: number | null): string | null {
  if (cents === null || cents === undefined) return null;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
    .format(cents / 100)
    .replace(/\u00a0/g, " ");
}

export function formatDuration(minutes: number | null): string | null {
  if (!minutes) return null;
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

/** "R$ 89,90" → 8990. Aceita "89,90", "89.90", "R$ 1.089,90". Retorna null se vazio. */
export function parsePriceToCents(input: string): number | null {
  const raw = input.replace(/R\$|\s/g, "");
  if (raw === "") return null;
  let normalized = raw;
  if (raw.includes(",")) normalized = raw.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return NaN;
  return Math.round(Number(normalized) * 100);
}

export function planInterestMessage(planName: string, priceLabel: string): string {
  return `Olá, Street Company! Quero fazer parte da Street: tenho interesse no plano ${planName} (${priceLabel}). Pode me passar como funciona a adesão?`;
}

export function serviceInterestMessage(serviceName: string): string {
  return `Olá, Street Company! Gostaria de tirar uma dúvida sobre o serviço ${serviceName}.`;
}

export const GENERAL_MESSAGE = "Olá, Street Company! Vim pelo site e gostaria de mais informações.";
export const PLANS_MESSAGE =
  "Olá, Street Company! Quero fazer parte da Street. Pode me explicar os planos Street Unlimited e Street Week?";

const DAY_ORDER = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const SCHEMA_DAYS: Record<string, string> = {
  Mo: "Monday",
  Tu: "Tuesday",
  We: "Wednesday",
  Th: "Thursday",
  Fr: "Friday",
  Sa: "Saturday",
  Su: "Sunday",
};

export function openingHoursSpecification(
  hours: { days: string[]; opens: string; closes: string }[],
) {
  return hours.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [...h.days]
      .sort((a, b) => DAY_ORDER.indexOf(a as never) - DAY_ORDER.indexOf(b as never))
      .map((d) => SCHEMA_DAYS[d]),
    opens: h.opens,
    closes: h.closes,
  }));
}

export function formatHourRange(opens: string, closes: string): string {
  const f = (t: string) => t.replace(":00", "h").replace(":", "h");
  return `${f(opens)} às ${f(closes)}`;
}
