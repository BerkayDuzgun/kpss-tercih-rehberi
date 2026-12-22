import type { MetadataRoute } from "next";
import { VERI_TARIHI, duzeyler, ilDuzeyler, iller, ince, istihdamlar, kodlar, kurumlar, unvanlar } from "@/lib/acilis";
import { PAGES, SITE } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const yollar = [...PAGES, ...[...kurumlar.values()].filter((g) => !ince(g)).map((g) => `/kurum/${g.slug}/`), ...[...unvanlar.values()].filter((g) => !ince(g)).map((g) => `/unvan/${g.slug}/`), ...[...kodlar.keys()].map((k) => `/nitelik/${k}/`), ...[...iller.keys()].map((s) => `/il/${s}/`),
    ...[...duzeyler.keys()].map((s) => `/duzey/${s}/`), ...[...istihdamlar.keys()].map((s) => `/istihdam/${s}/`), ...[...ilDuzeyler.keys()].map((k) => `/il/${k}/`)];
  return yollar.map((p) => ({ url: SITE.url + p, lastModified: VERI_TARIHI }));
}
