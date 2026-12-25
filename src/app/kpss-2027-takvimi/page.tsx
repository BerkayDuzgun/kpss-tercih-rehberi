import Link from "next/link";
import { GezinmeYolu, JsonLd } from "@/components/Acilis";
import { Dis, Kaynak } from "@/components/KilavuzYazisi";
import { type EtiketliAdim, SiradakiAdim } from "@/components/SiradakiAdim";
import { pageMeta } from "@/lib/site";
import { TAKVIM, takvimAdimlari } from "@/lib/takvimVeri";
import { aralikYaz, gunYaz } from "@/lib/takvim";

const YOL = "/kpss-2027-takvimi/";
export const metadata = pageMeta("2027 KPSS takvimi: başvuru, sınav, sonuç – Kadro Yolu",
  "2027-KPSS A Grubu başvuru, geç başvuru, Genel Yetenek-Genel Kültür ve Alan Bilgisi sınav günleri ile sonuç tarihi; ÖSYM sınav takviminden.", YOL);

export default function Sayfa() {
  const liste: EtiketliAdim[] = takvimAdimlari();
  const ld = liste.filter((a) => a.tur === "sinav").map((a) => ({
    "@context": "https://schema.org", "@type": "Event", name: a.oturumlar.join(", "), startDate: a.bas,
    organizer: { "@type": "Organization", name: "ÖSYM", url: "https://www.osym.gov.tr" },
  }));
  return (
    <article className="yazi">
      <JsonLd veri={ld} />
      <GezinmeYolu yol={[["/", "Kadro ara"], ["/kpss-nasil-isler/", "KPSS nasıl işler?"], [YOL, "2027 KPSS takvimi"]]} />
      <h1>2027 KPSS takvimi</h1>
      <p>ÖSYM sınav takviminde 2027-KPSS için yer alan başvuru, sınav ve sonuç tarihleri. ÖSYM takvimi güncelleyebilir; başvurmadan önce ÖSYM&apos;nin duyurularını ve sınav kılavuzunu kontrol edin.</p>
      <SiradakiAdim liste={liste} />
      <table className="mb-3 w-full border border-cizgi text-sm">
        <caption className="sr-only">2027-KPSS A Grubu takvimi</caption>
        <thead className="bg-lacivert-acik text-left"><tr><th scope="col" className="p-2">Adım</th><th scope="col" className="p-2">Tarih</th></tr></thead>
        <tbody className="divide-y divide-cizgi">
          {liste.map((a) => <tr key={`${a.tur}-${a.bas}`}><th scope="row" className="p-2 text-left font-medium">{a.etiket}</th><td className={`p-2 ${a.tur === "sinav" ? "font-semibold" : ""}`}>{aralikYaz(a)}</td></tr>)}
        </tbody>
      </table>
      <p className="text-sm text-soluk">Başvuru, geç başvuru ve sonuç tarihleri üç oturum için aynıdır. Saatler Türkiye saatidir.</p>
      <h2>Bu takvimde neler yok?</h2>
      <p>ÖSYM takviminde 2027 için yalnızca KPSS A Grubu oturumları var: Genel Yetenek-Genel Kültür ile iki günlük Alan Bilgisi. KPSS Lisans (B grubu), Ön Lisans, Ortaöğretim ve EKPSS için 2027 satırı bulunmuyor.</p>
      <p>Kadro tercihlerinin (merkezî yerleştirme) tarihleri de bu takvimde yer almıyor. Her tercih dönemini ÖSYM ayrı bir tercih kılavuzuyla duyurur. Tercihin nasıl yapıldığını <Link href="/tercih-rehberi/" prefetch={false}>KPSS tercih rehberinde</Link> anlattık.</p>
      <Kaynak><Dis href={TAKVIM.kaynak.url}>{TAKVIM.kaynak.ad}</Dis>, {gunYaz(TAKVIM.kaynak.okundu, false)} tarihinde kaydedilen sürüm.</Kaynak>
    </article>
  );
}
