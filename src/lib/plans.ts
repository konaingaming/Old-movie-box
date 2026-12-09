export interface AccessPlan {
  id: string;
  price: number;
  durationDays: number;
  popular?: boolean;
  name: { en: string; ur: string };
  tagline: { en: string; ur: string };
  features: { en: string[]; ur: string[] };
}

export const FREE_DOWNLOAD_LIMIT = 10;

export const ACCESS_PLANS: AccessPlan[] = [
  {
    id: "day",
    price: 150,
    durationDays: 1,
    name: { en: "Day Pass", ur: "ایک دن کا پاس" },
    tagline: { en: "24 hours of unlimited films and downloads.", ur: "24 گھنٹے بغیر حد فلمیں اور ڈاؤن لوڈ۔" },
    features: {
      en: ["Unlimited films for 24 hours", "Unlimited downloads", "Works on all your devices"],
      ur: ["24 گھنٹے بغیر حد فلمیں", "بغیر حد ڈاؤن لوڈ", "آپ کے تمام آلات پر"],
    },
  },
  {
    id: "week",
    price: 500,
    durationDays: 7,
    popular: true,
    name: { en: "Week Pass", ur: "ایک ہفتے کا پاس" },
    tagline: { en: "Seven days of unlimited films and downloads.", ur: "سات دن بغیر حد فلمیں اور ڈاؤن لوڈ۔" },
    features: {
      en: ["Unlimited films for 7 days", "Unlimited downloads", "Priority support"],
      ur: ["7 دن بغیر حد فلمیں", "بغیر حد ڈاؤن لوڈ", "ترجیحی معاونت"],
    },
  },
  {
    id: "month",
    price: 1200,
    durationDays: 30,
    name: { en: "Month Pass", ur: "ایک ماہ کا پاس" },
    tagline: { en: "Best value for regular watching.", ur: "باقاعدہ دیکھنے کے لیے بہترین۔" },
    features: {
      en: ["Unlimited films for 30 days", "Unlimited downloads", "Priority support"],
      ur: ["30 دن بغیر حد فلمیں", "بغیر حد ڈاؤن لوڈ", "ترجیحی معاونت"],
    },
  },
];

export function accessPlanById(id: string): AccessPlan | undefined {
  return ACCESS_PLANS.find((plan) => plan.id === id);
}

const pkr = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

export function formatPkr(amount: number): string {
  return pkr.format(amount);
}
