import { ACIK_AD, GECMIS_AD, SONUC_AD } from "@/lib/donem";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { AltCubuk, CerezBandi, UstCubuk } from "@/components/Kabuk";
import { UygulamaKaydi } from "@/components/Uygulama";
import { CEREZ_BETIGI, ONAY_BETIGI, REKLAM_ETKIN, REKLAM_ISTEMCI } from "@/lib/reklam";
import { VERI_SURUMU } from "@/lib/acilis";
import { SITE } from "@/lib/site";
import "./globals.css";

const plex = IBM_Plex_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-plex", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["500", "600"], variable: "--font-plex-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.name,
  description: "KPSS kadro, nitelik kodu ve önceki dönem yerleştirme puanı sorgulama aracı.",
  applicationName: SITE.name, appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" }, formatDetection: { telephone: false },
  icons: { icon: [{ url: `${SITE.base}/favicon.svg`, type: "image/svg+xml" }, { url: `${SITE.base}/favicon-48.png`, sizes: "48x48", type: "image/png" }, { url: `${SITE.base}/favicon.ico`, sizes: "16x16 32x32 48x48" }], apple: `${SITE.base}/apple-touch-icon.png` },
  ...(REKLAM_ETKIN ? { other: { "google-adsense-account": REKLAM_ISTEMCI } } : {}),
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#102438" };

const ALT = [["/kpss-nasil-isler/", "KPSS nasıl işler?"], ["/tercih-rehberi/", "Tercih rehberi"], ["/kadro-robotu/", "Kadro robotu"], ["/puan-hesapla/", "Net hesapla"], ["/nitelik-kodlari/", "Nitelik kodları"], ["/kurum/", "Kurumlar"], ["/unvan/", "Unvanlar"], ["/il/", "İller"], ["/sss/", "Sık sorulanlar"], ["/hakkinda/", "Hakkında ve kaynaklar"], ["/iletisim/", "İletişim"],
  ["/gizlilik-politikasi/", "Gizlilik"], ["/cerez-politikasi/", "Çerezler"], ["/cerez-politikasi/#onay", "Çerez tercihleri"], ["/kullanim-kosullari/", "Kullanım koşulları"]] as const;

/** Kardeş siteler (aynı ekibin bağımsız rehberleri); sabit https alan adları */
const KARDES = [["https://universiteyolu.com", "Üniversite Yolu", "YKS tercih"], ["https://liseyolu.com.tr", "Lise Yolu", "LGS tercih"]] as const;

export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" data-veri={VERI_SURUMU} className={`${plex.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: CEREZ_BETIGI + (REKLAM_ETKIN ? ONAY_BETIGI : "") }} /></head>
      <body className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] font-sans md:pb-0">
        <a href="#icerik" className="yazdirma fixed -top-24 left-2 z-50 inline-flex min-h-11 items-center border border-lacivert bg-kart px-4 font-semibold text-lacivert focus:top-2">İçeriğe geç</a>
        <CerezBandi />
        <UstCubuk />
        <main id="icerik" tabIndex={-1} className="outline-none">{children}</main>
        <footer className="yazdirma mt-8 border-t border-cizgi bg-kart px-4 py-5 text-sm text-soluk">
          <div className="mx-auto max-w-7xl">
            <nav aria-label="Alt bilgi" className="flex flex-wrap gap-x-5">{ALT.map(([h, a]) => <Link key={h} href={h} prefetch={false} className="inline-flex min-h-11 min-w-11 items-center hover:text-lacivert hover:underline">{a}</Link>)}</nav>
            <nav aria-label="Diğer rehberler" className="mt-2 flex flex-wrap items-center gap-x-5 border-t border-cizgi pt-2"><span className="etiket">Diğer rehberler</span>
              {KARDES.map(([h, a, d]) => <a key={h} href={h} className="inline-flex min-h-11 items-center hover:text-lacivert hover:underline">{a}<span className="ml-1.5 text-xs">· {d}</span></a>)}</nav>
            <div className="mt-3 flex items-start gap-3 border-t border-cizgi pt-3"><BrandLogo tur="amblem" ton="acik" boyut={28} /><p className="max-w-3xl">{SITE.name} bağımsız bir bilgi aracıdır; ÖSYM veya kadro ilan eden kurumlarla resmî bağı yoktur. Tercihler yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır. Veri: ÖSYM {ACIK_AD} tercih kılavuzu tabloları, {SONUC_AD} ve {GECMIS_AD} yerleştirme puanları.</p></div>
          </div>
        </footer>
        <AltCubuk />
        <UygulamaKaydi />
      </body>
    </html>
  );
}
