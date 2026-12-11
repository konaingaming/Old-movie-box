/**
 * Central payment details. Update here and every payment screen follows.
 */
export const PAYMENT = {
  shopName: "SHAGUFTA Shop",
  tillId: "98388088",
  jazzcash: "03021147442",
  easypaisa: "03144254904",
  qr: "/payments/jazzcash-qr.jpg",
} as const;

export function formatMobile(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return value;
}
