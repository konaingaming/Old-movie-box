/**
 * Central payment details. Update here and every payment screen follows.
 * Only JazzCash Business is offered — customers (and companies) can pay from
 * JazzCash, EasyPaisa, Raast or any bank app by sending to this account.
 */
export const PAYMENT = {
  shopName: "SHAGUFTA Shop",
  tillId: "98388088",
  jazzcash: "03021147442",
  qr: "/payments/jazzcash-qr.jpg",
} as const;

export function formatMobile(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return value;
}
