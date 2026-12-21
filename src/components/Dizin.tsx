import type { Grup } from "@/lib/acilis";
import { sayi } from "@/lib/bicim";
import { SITE } from "@/lib/site";
import { GezinmeYolu, kac } from "./Acilis";

/** Kurum ve unvan dizini: baş harfe göre bölünmüş bağlantı listesi */
export function DizinSayfasi({ tur, baslik, giris, gruplar }: { tur: "kurum" | "unvan" | "il"; baslik: string; giris: string; gruplar: Grup[] }) {
  const harf = new Map<string, Grup[]>();
  for (const g of gruplar) { const h = g.ad[0]!.toLocaleUpperCase("tr-TR"); harf.set(h, [...(harf.get(h) ?? []), g]); }
  return (
    <div className="mx-auto max-w-4xl px-4 py-4">
      <GezinmeYolu yol={[["/", "Kadro ara"], [`/${tur}/`, tur === "kurum" ? "Kurumlar" : tur === "unvan" ? "Unvanlar" : "İller"]]} />
      <h1 className="mt-2 text-2xl font-bold text-lacivert md:text-3xl">{baslik}</h1>
      <p className="mt-3 text-soluk">{giris}</p>
      {[...harf].map(([h, l]) => (
        <section key={h} className="mt-6"><h2 className="font-semibold text-lacivert">{h}</h2>
          <ul className="dizin yuzey" dangerouslySetInnerHTML={{ __html: l.map((g) => `<li><a href="${SITE.base}/${tur}/${g.slug}/"><span>${kac(g.ad)}</span><small>${g.acik.length ? `${sayi(g.acik.length)} açık` : "geçmiş dönem"}</small></a></li>`).join("") }} /></section>))}
    </div>
  );
}
