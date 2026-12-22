import { VeriKunyesi } from "@/components/VeriKunyesi";
import { ozelListeler, type Grup } from "@/lib/acilis";
import { sayi } from "@/lib/bicim";
import { SITE } from "@/lib/site";
import { Baglar, GezinmeYolu, kac } from "./Acilis";
import { DizinSuzgec } from "./DizinSuzgec";

/** Kurum ve unvan dizini: baş harfe göre bölünmüş bağlantı listesi */
export function DizinSayfasi({ tur, baslik, giris, gruplar }: { tur: "kurum" | "unvan" | "il"; baslik: string; giris: string; gruplar: Grup[] }) {
  const harf = new Map<string, Grup[]>();
  for (const g of gruplar) { const h = g.ad[0]!.toLocaleUpperCase("tr-TR"); harf.set(h, [...(harf.get(h) ?? []), g]); }
  return (
    <div className="mx-auto max-w-4xl px-4 py-4">
      <GezinmeYolu yol={[["/", "Kadro ara"], [`/${tur}/`, tur === "kurum" ? "Kurumlar" : tur === "unvan" ? "Unvanlar" : "İller"]]} />
      <h1 className="mt-2 text-2xl font-bold text-lacivert md:text-3xl">{baslik}</h1>
      <VeriKunyesi className="mt-1.5" />
      <p className="mt-3 text-soluk">{giris}</p>
      <DizinSuzgec ad={tur === "kurum" ? "Kurum" : tur === "unvan" ? "Unvan" : "İl"} />
      {harf.size > 4 && <nav aria-label="Harf dizini" data-harf-dizini className="mt-1">
        <ul className="flex flex-wrap gap-1">{[...harf.keys()].map((h, i) => <li key={h}>
          <a href={`#harf-${i}`} className="inline-flex size-11 items-center justify-center rounded-md border border-cizgi bg-kart font-semibold text-lacivert hover:border-lacivert">{h}</a></li>)}</ul>
      </nav>}
      <div data-dizin>
      {[...harf].map(([h, l], i) => (
        <section key={h} id={`harf-${i}`} className="mt-6 scroll-mt-4"><h2 className="font-semibold text-lacivert">{h}</h2>
          <ul className="dizin yuzey" dangerouslySetInnerHTML={{ __html: l.map((g) => `<li><a href="${SITE.base}/${tur}/${g.slug}/"><span>${kac(g.ad)}</span><small>${g.acik.length ? `${sayi(g.acik.length)} açık` : "geçmiş dönem"}</small></a></li>`).join("") }} /></section>))}
      </div>
      <Baglar baslik="Düzeye ve istihdam şekline göre KPSS kadroları" baglar={ozelListeler()} />
    </div>
  );
}
