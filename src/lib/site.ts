import type { Metadata } from "next";
import { REKLAM_ETKIN, REKLAM_ISTEMCI } from "./reklam";

export const SITE = {
  name: "Kadro Yolu",
  short: "Kadro Yolu",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  base: process.env.NEXT_PUBLIC_BASE_PATH || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** Gerçek reklam etkinse AdSense istemci kimliği, değilse boş (yasal metinler buna göre değişir) */
  adClient: REKLAM_ETKIN ? REKLAM_ISTEMCI : "",
};

export const PAGES = ["/", "/kadro-robotu/", "/puan-hesapla/", "/kpss-nasil-isler/", "/tercihlerim/", "/nitelik-kodlari/", "/kurum/", "/unvan/", "/sss/", "/hakkinda/", "/iletisim/",
  "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = SITE.url + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website", images: [{ url: `${SITE.url}/og.png`, width: 1200, height: 630, alt: SITE.name }] },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE.url}/og.png`] },
  };
}
