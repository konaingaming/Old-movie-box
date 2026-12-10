import { actionUrl } from "./action-token";

const TELEGRAM_API = "https://api.telegram.org";

export async function notifyTelegram(
  text: string,
  buttons?: { text: string; url: string }[],
): Promise<boolean> {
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
        ...(buttons && buttons.length
          ? { reply_markup: { inline_keyboard: [buttons] } }
          : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function stripHtml(text: string): string {
  return text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .trim();
}

/**
 * Sends a plain-text alert to the owner through the WhatsApp Cloud API.
 * Needs WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ALERT_NUMBER.
 * Returns false (silently) when it is not configured, so the app never breaks.
 */
export async function notifyWhatsApp(text: string): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = (process.env.WHATSAPP_ALERT_NUMBER ?? "").replace(/[^\d]/g, "");
  if (!token || !phoneId || !to) return false;

  try {
    const res = await fetch(
      `https://graph.facebook.com/v20.0/${phoneId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to,
          type: "text",
          text: { preview_url: true, body: stripHtml(text) },
        }),
        signal: AbortSignal.timeout(8000),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Sends the owner a new-payment alert on every configured channel
 * (Telegram + WhatsApp). Never throws.
 */
export async function notifyOwner(
  text: string,
  buttons?: { text: string; url: string }[],
): Promise<{ telegram: boolean; whatsapp: boolean }> {
  const [telegram, whatsapp] = await Promise.all([
    notifyTelegram(text, buttons),
    notifyWhatsApp(text),
  ]);
  return { telegram, whatsapp };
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
  const link = actionUrl(input.requestId, input.baseUrl);
  return [
    "💸 <b>New payment received</b>",
    `Customer: ${input.name} (${input.email})`,
    `Pass: ${input.planName} · ${input.amount}`,
    `Transaction ID: <code>${input.txnId}</code>`,
    `Request #${input.requestId}`,
    "",
    "Tap below to review and confirm or reject.",
    link,
  ].join("\n");
}
