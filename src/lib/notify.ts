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
/**
 * Free personal WhatsApp alert via CallMeBot (no Meta business account needed).
 * The owner links their number once, then gets a plain WhatsApp message here.
 * Needs WHATSAPP_ALERT_NUMBER and WHATSAPP_CALLMEBOT_KEY.
 */
export async function notifyWhatsAppCallMeBot(text: string): Promise<boolean> {
  const to = (process.env.WHATSAPP_ALERT_NUMBER ?? "").replace(/[^\d]/g, "");
  const apiKey = process.env.WHATSAPP_CALLMEBOT_KEY?.trim();
  if (!to || !apiKey) return false;

  try {
    const url =
      "https://api.callmebot.com/whatsapp.php" +
      `?phone=${encodeURIComponent(`+${to}`)}` +
      `&text=${encodeURIComponent(stripHtml(text))}` +
      `&apikey=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return false;
    const body = (await res.text()).toLowerCase();
    // CallMeBot returns HTTP 200 even for errors, so require its success text.
    if (body.includes("queued") || body.includes("sent") || body.includes("success")) {
      return true;
    }
    console.warn("[notify] callmebot rejected the message:", body.slice(0, 160));
    return false;
  } catch {
    return false;
  }
}

export interface NotifyResult {
  telegram: boolean;
  whatsapp: boolean;
  callmebot: boolean;
  delivered: boolean;
}

/**
 * Sends the owner a new-payment alert on every configured channel
 * (Telegram + WhatsApp Cloud API + free CallMeBot WhatsApp). Never throws.
 */
export async function notifyOwner(
  text: string,
  buttons?: { text: string; url: string }[],
): Promise<NotifyResult> {
  const [telegram, whatsapp, callmebot] = await Promise.all([
    notifyTelegram(text, buttons),
    notifyWhatsApp(text),
    notifyWhatsAppCallMeBot(text),
  ]);
  return {
    telegram,
    whatsapp,
    callmebot,
    delivered: telegram || whatsapp || callmebot,
  };
}

/** Which alert channels have credentials configured (booleans only, no secrets). */
export function notificationChannels() {
  return {
    telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    whatsappCloud: Boolean(
      process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID,
    ),
    callmebot: Boolean(process.env.WHATSAPP_CALLMEBOT_KEY),
  };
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
