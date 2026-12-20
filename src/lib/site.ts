import type { Metadata } from "next";

export const SITE = {
  name: "KPSS Kadro & Tercih Rehberi",
  short: "KPSS Kadro Rehberi",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  base: process.env.NEXT_PUBLIC_BASE_PATH || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  adClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "",
  adSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || "",
};

export const PAGES = ["/", "/tercihlerim/", "/nitelik-kodlari/", "/sss/", "/hakkinda/", "/iletisim/",
  "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = SITE.url + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website" },
  };
}
