import type { AdPosition } from "./types";
import type { Locale } from "./i18n";

export interface AdPlan {
  id: string;
  position: AdPosition;
  price: number;
  popular?: boolean;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  features: Record<Locale, string[]>;
}

export const AD_PLANS: AdPlan[] = [
  {
    id: "sponsored-card",
    position: "sponsored_card",
    price: 29,
    name: { en: "Sponsored Card", ur: "اسپانسر شدہ کارڈ" },
    description: {
      en: "A native card inside the homepage sponsored row.",
      ur: "ہوم پیج کی اسپانسر شدہ قطار میں قدرتی کارڈ۔",
    },
    features: {
      en: ["Homepage sponsored row", "Image, title and description", "Click tracking", "Monthly report"],
      ur: ["ہوم پیج اسپانسر شدہ قطار", "تصویر، عنوان اور تفصیل", "کلک ٹریکنگ", "ماہانہ رپورٹ"],
    },
  },
  {
    id: "homepage-banner",
    position: "homepage_banner",
    price: 49,
    name: { en: "Homepage Banner", ur: "ہوم پیج بینر" },
    description: {
      en: "Wide banner above the fold on the homepage.",
      ur: "ہوم پیج کے اوپر چوڑا بینر۔",
    },
    features: {
      en: ["Top homepage placement", "Full-width responsive creative", "Impression and click stats", "Monthly report"],
      ur: ["ہوم پیج پر نمایاں جگہ", "فل چوڑائی ریسپانسیو کریٹو", "امپریشن اور کلک اعداد", "ماہانہ رپورٹ"],
    },
  },
  {
    id: "footer-banner",
    position: "footer",
    price: 39,
    name: { en: "Footer Banner", ur: "فوٹر بینر" },
    description: {
      en: "Banner above the footer on every page.",
      ur: "ہر صفحے کے فوٹر سے اوپر بینر۔",
    },
    features: {
      en: ["Every page, site-wide", "Long session exposure", "Impression and click stats", "Monthly report"],
      ur: ["ہر صفحہ، پوری سائٹ", "طویل سیشن نمائش", "امپریشن اور کلک اعداد", "ماہانہ رپورٹ"],
    },
  },
  {
    id: "header-banner",
    position: "header",
    price: 79,
    popular: true,
    name: { en: "Header Banner", ur: "ہیڈر بینر" },
    description: {
      en: "Sticky placement under the header, seen first on every page.",
      ur: "ہیڈر کے نیچے چپکنے والی جگہ، ہر صفحے پر سب سے پہلے نظر آتی ہے۔",
    },
    features: {
      en: ["Highest visibility slot", "Every page, above the content", "Impression and click stats", "Priority support"],
      ur: ["سب سے زیادہ نمائش", "ہر صفحے پر مواد سے اوپر", "امپریشن اور کلک اعداد", "ترجیحی معاونت"],
    },
  },
];
