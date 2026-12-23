import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  const b = SITE.base;
  return {
    id: `${b}/`, name: "Kadro Yolu: KPSS kadro arama", short_name: "Kadro Yolu", description: "KPSS kadro, nitelik kodu ve taban puanı sorgulama; çevrimdışı çalışan tercih taslağı.",
    lang: "tr", dir: "ltr", start_url: `${b}/?kaynak=pwa`, scope: `${b}/`, display: "standalone", background_color: "#102438", theme_color: "#102438", categories: ["education"],
    icons: [
      { src: `${b}/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${b}/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${b}/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      { src: `${b}/ekran-arama.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "KPSS kadro arama ekranı" },
      { src: `${b}/ekran-sonuclar.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Puanınıza uygun kadro sonuçları" },
      { src: `${b}/ekran-ayrinti.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Kadro ayrıntısı ve geçen dönem taban puanı" },
      { src: `${b}/ekran-nitelik.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Nitelik kodu sorgulama" },
      { src: `${b}/ekran-tercih.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Tercih taslağı" },
    ],
    shortcuts: [
      { name: "Tercih taslağım", short_name: "Taslağım", url: `${b}/tercihlerim/`, icons: [{ src: `${b}/kisayol-tercih-96.png`, sizes: "96x96", type: "image/png" }] },
      { name: "Nitelik kodu sorgula", short_name: "Nitelik kodu", url: `${b}/nitelik-kodlari/`, icons: [{ src: `${b}/kisayol-nitelik-96.png`, sizes: "96x96", type: "image/png" }] },
    ],
  };
}
