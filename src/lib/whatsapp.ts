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
}: {
  planName: string;
  amount: string;
  txn?: string;
}): string {
  const lines = [
    "Hello ULTRA DOWNLOAD PRO!",
    `I have sent the payment for the ${planName} pass (${amount}).`,
    txn ? `Transaction ID: ${txn}` : "Transaction ID: (writing in chat)",
    "I am attaching my payment screenshot here.",
  ];
  return lines.join("\n");
}
