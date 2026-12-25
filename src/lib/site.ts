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

export const PAGES = ["/", "/kadro-robotu/", "/puan-hesapla/", "/kpss-nasil-isler/", "/tercih-rehberi/", "/kpss-2027-takvimi/", "/rehber/kpss-tercih-sartlari/", "/rehber/memur-sozlesmeli-personel-farki/", "/tercihlerim/", "/nitelik-kodlari/", "/kurum/", "/unvan/", "/il/", "/sss/", "/hakkinda/", "/iletisim/",
  "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

// Paylaşım görseli. Kimlik (amblem, ad, KPSS) ortadaki 630x630 karede durur: WhatsApp küçük önizlemesi
// görselin ortasından kare keser. Görsel değişince ?v= değerini artırın (sosyal ağ önbellekleri).
const OG_GORSEL = {
  url: `${SITE.url}/og.png?v=2`, width: 1200, height: 630, type: "image/png",
  alt: "Kadro Yolu amblemi ve adı: KPSS kadro ve nitelik kodu sorgulama, geçmiş taban puanları",
};

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = SITE.url + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website", images: [OG_GORSEL] },
    twitter: { card: "summary_large_image", title, description, images: [OG_GORSEL] },
  };
}
