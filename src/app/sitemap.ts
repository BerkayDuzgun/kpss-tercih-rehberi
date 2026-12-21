import type { MetadataRoute } from "next";
import { VERI_TARIHI, kodlar, kurumlar, unvanlar } from "@/lib/acilis";
import { PAGES, SITE } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const yollar = [...PAGES, ...[...kurumlar.keys()].map((s) => `/kurum/${s}/`), ...[...unvanlar.keys()].map((s) => `/unvan/${s}/`), ...[...kodlar.keys()].map((k) => `/nitelik/${k}/`)];
  return yollar.map((p) => ({ url: SITE.url + p, lastModified: VERI_TARIHI }));
}
