const TELEGRAM_API = "https://api.telegram.org";

export async function notifyTelegram(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  try {
    const res = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function paymentAlert(input: {
  name: string;
  email: string;
  planName: string;
  amount: string;
  txnId: string;
  requestId: number;
  baseUrl?: string;
}): string {
  const base = input.baseUrl ?? process.env.BETTER_AUTH_URL ?? "";
  const link = base ? `${base}/admin/payments` : "/admin/payments";
  return [
    "💸 <b>New download pass payment</b>",
    `Customer: ${input.name} (${input.email})`,
    `Pass: ${input.planName} · ${input.amount}`,
    `Transaction ID: <code>${input.txnId}</code>`,
    `Request #${input.requestId}`,
    "",
    `Open Payments to approve: ${link}`,
  ].join("\n");
}
