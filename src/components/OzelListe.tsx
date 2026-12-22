import type { ReactNode } from "react";
import { VeriKunyesi } from "@/components/VeriKunyesi";
import { Baglar, GezinmeYolu, KadroBolumleri, KodBaglari } from "@/components/Acilis";
import { ilgili, ilgiliKodlar, ozet, type AltGrup, type Bag } from "@/lib/acilis";
import { okunur, sayi, type Seviye } from "@/lib/veri";

/** Düzey, istihdam şekli ve il × düzey sayfalarının ortak gövdesi: içerik tamamen veriden, elle yazılan yalnız tanım cümlesi */
export function OzelListe({ g, yol, baslik, tanim, sorgu, baglar, satir = 24 }: {
  g: AltGrup; yol: [string, string][]; baslik: ReactNode; tanim: ReactNode; sorgu: (s: Seviye, donem: string) => string;
  baglar: { baslik: string; baglar: Bag[] }[]; satir?: number;
}) {
  // Tek düzeyli grupta “tamamı … düzeyinde” başlığı yineler
  const cumleler = ozet(g, "bu listede").map((c) => (g.seviye ? c.replace(/; tamamı [^.]+ düzeyinde/u, "") : c));
  const ist = g.seviye ? [...g.acik.reduce((m, k) => m.set(k.istihdam, (m.get(k.istihdam) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]) : [];
  return (
    <article className="mx-auto max-w-4xl px-4 py-4">
      <GezinmeYolu yol={yol} />
      <h1 className="mt-2 text-2xl font-bold text-lacivert md:text-3xl">{baslik}</h1>
      <VeriKunyesi className="mt-1.5" />
      <p className="mt-3 leading-relaxed">{tanim}</p>
      <p className="mt-2 leading-relaxed">{cumleler.join(" ")}{ist.length > 1 && ` İstihdam şekline göre kadro kodu sayısı: ${ist.map(([a, n]) => `${okunur(a).toLocaleLowerCase("tr-TR")} ${sayi(n)}`).join(", ")}.`}</p>
      <KadroBolumleri g={g} alan={null} sorgu={sorgu} satir={satir} />
      {baglar.map((b) => <Baglar key={b.baslik} baslik={b.baslik} baglar={b.baglar} />)}
      <Baglar baslik="Kadro açan kurumlar" baglar={ilgili(g, "kurum", 16)} />
      <Baglar baslik="Unvanlar" baglar={ilgili(g, "unvan", 16)} />
      <KodBaglari baslik="En çok aranan nitelik kodları" baglar={ilgiliKodlar(g, 8)} />
    </article>
  );
}
