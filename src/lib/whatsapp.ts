export const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "923000000000"
).replace(/[^\d]/g, "");

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function paymentWhatsappMessage({
  planName,
  amount,
  txn,
  accountCode,
}: {
  planName: string;
  amount: string;
  txn?: string;
  accountCode?: string | null;
}): string {
  const lines = [
    "بھائی میں نے payment send کر دی ہے۔",
    accountCode ? `Mera account code: ${accountCode}` : "Mera account code: (profile mein mojood hai)",
    `Plan: ${planName} (${amount})`,
    txn ? `Transaction ID: ${txn}` : "Transaction ID: (chat mein bhej raha hoon)",
    "Payment screenshot attach kar raha hoon — please pass unlock kar dein.",
  ];
  return lines.join("\n");
}
