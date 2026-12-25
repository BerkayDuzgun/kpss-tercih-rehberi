import { ACIK_K } from "@/lib/donem";
import { VeriKunyesi } from "@/components/VeriKunyesi";
import type { Metadata } from "next";
import Link from "next/link";
import { Baglar, GezinmeYolu, KadroBolumleri, KodBaglari, aramaAdresi } from "@/components/Acilis";
import { ilgili, ilgiliKodlar, kadroSayisi, kodMetinleri, kodSeviyesi, kodlar, kullananKadro, ozet, yakinKodlar } from "@/lib/acilis";
import { sigan } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { SEVIYE, bilgiNotu, donemAdi, sayi } from "@/lib/veri";

export const dynamicParams = false;
export const generateStaticParams = () => [...kodlar.keys()].map((kod) => ({ kod }));
type P = { params: Promise<{ kod: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { kod } = await params, g = kodlar.get(kod)!, m = kodMetinleri(kod)[0]!.metin;
  const son = g.acik.length ? ` ${ACIK_K}'de ${sayi(kadroSayisi(g))} açık kadroda ${bilgiNotu(m) ? "yer alıyor" : "aranıyor"}.` : " Kadrolar ve önceki dönem puanları.";
  return pageMeta(`KPSS ${kod} nitelik kodu ne demek? Kadrolar – Kadro Yolu`, `${sigan(155 - son.length - 7, `${m}`)}${son} (${kod})`, `/nitelik/${kod}/`);
}
export default async function Sayfa({ params }: P) {
  const { kod } = await params, g = kodlar.get(kod)!, metinler = kodMetinleri(kod), sv = kodSeviyesi(kod);
  // Yükümlülük bildirmeyen kod (ör. 7300 vardiya) şart değil bilgi notudur: “arayan” denmez
  const bilgi = bilgiNotu(metinler[0]?.metin), fiil = bilgi ? "bu kodun yer aldığı" : "bu kodu arayan", Fiil = bilgi ? "Bu kodun yer aldığı" : "Bu kodu arayan";
  const genel = sv && SEVIYE[sv].genel !== kod ? SEVIYE[sv].genel : null, genelSayi = sv && genel ? kullananKadro(sv, genel) : 0;
  return (
    <article className="mx-auto max-w-4xl px-4 py-4">
      <GezinmeYolu yol={[["/", "Kadro ara"], ["/nitelik-kodlari/", "Nitelik kodları"], [`/nitelik/${kod}/`, kod]]} />
      <h1 className="mt-2 text-2xl font-bold text-lacivert md:text-3xl">KPSS <span className="font-mono">{kod}</span> nitelik kodu ne demek?</h1>
      <VeriKunyesi className="mt-1.5" />
      <div className="yuzey mt-4 border-l-4 border-l-bronz p-4">
        {metinler.map((x, i) => <div key={i} className={i ? "mt-3 border-t border-cizgi pt-3" : ""}><p className="etiket">Resmî açıklama · {x.donemler.map(donemAdi).join(", ")}</p><p className="mt-1 leading-relaxed">{x.metin}</p></div>)}
        {bilgi && <p className="mt-3 text-sm text-soluk">Açıklaması bir yükümlülük bildirmediği için bu kodu şart değil, kadro hakkında bilgi notu olarak gösteriyoruz.</p>}
        {metinler.length > 1 && <p className="mt-3 text-sm text-kehribar">Bu kodun açıklaması dönemler arasında değişmiştir. Aşağıda yalnızca en yeni açıklamanın geçerli olduğu dönemlerin kadroları yer alır.</p>}
      </div>
      <p className="mt-3 leading-relaxed">{ozet(g, fiil).join(" ")}</p>
      {sv && genel && genelSayi > 0 && <p className="mt-2 leading-relaxed">Ayrıca {SEVIYE[sv].ad.toLocaleLowerCase("tr-TR")} düzeyindeki {sayi(genelSayi)} kadro kodunda bölüm ayrımı yapmayan <Link href={`/nitelik/${genel}/`} className="inline-flex min-h-11 items-center font-medium text-lacivert underline underline-offset-4">{genel} kodu</Link> yer alıyor.</p>}
      <KadroBolumleri g={g} alan={null} sorgu={aramaAdresi("kod", kod)} />
      <Baglar baslik={`${Fiil} kurumlar`} baglar={ilgili(g, "kurum", 12)} />
      <Baglar baslik={`${Fiil} unvanlar`} baglar={ilgili(g, "unvan", 12)} />
      <Baglar baslik="Bu kodla kadro açılan iller" baglar={ilgili(g, "il", 12)} />
      <KodBaglari baslik="Aynı kadrolarda geçen diğer kodlar" baglar={ilgiliKodlar(g, 8)} />
      <KodBaglari baslik={sv ? `Numarası yakın diğer ${SEVIYE[sv].ad.toLocaleLowerCase("tr-TR")} kodları` : "Numarası yakın diğer kodlar"} baglar={yakinKodlar(kod, 6)} />
    </article>
  );
}
