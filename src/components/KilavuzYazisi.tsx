import Link from "next/link";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { GezinmeYolu, JsonLd } from "@/components/Acilis";
import { DonemUyarisi } from "@/components/DonemUyarisi";

/* Kılavuza dayalı rehber yazıları. Her bilgi aşağıdaki ÖSYM belgesinden alınır; belgede bulunmayan kural yazılmaz.
   Sayfa: kılavuzda belgenin üzerindeki basılı numara (kapaktan sonraki ilk sayfa 1). */
export const KILAVUZ = "https://dokuman.osym.gov.tr/pdfdokuman/2026/KPSS/TERCIH1/kilavuz_t1d03072026.pdf";
export const K = "KPSS-2026/1 Tercih Kılavuzu (ÖSYM, Temmuz 2026)";

export function Dis({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
export function Kaynak({ children }: { children: ReactNode }) {
  return <p className="border-l-2 border-cizgi-koyu pl-3 text-sm text-soluk"><span className="etiket mr-1.5">Kaynak</span>{children}</p>;
}
export function Yorum({ children }: { children: ReactNode }) {
  return <p className="border-l-2 border-bronz pl-3"><span className="etiket mr-1.5">Bizim yorumumuz</span>{children}</p>;
}

/** Soru, sayfada görünen kısa yanıt (FAQPage ile birebir aynı metin) ve ayrıntı */
export interface Soru { id: string; soru: string; yanit: string; govde: ReactNode }

export function KilavuzYazisi({ yol, baslik, etiket, giris, sorular, sonra }: { yol: [string, string][]; baslik: string; etiket: string; giris: ReactNode; sorular: Soru[]; sonra?: ReactNode }) {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: sorular.map((s) => ({ "@type": "Question", name: s.soru, acceptedAnswer: { "@type": "Answer", text: s.yanit } })) };
  return (
    <article className="yazi">
      <JsonLd veri={ld} />
      <GezinmeYolu yol={yol} />
      <h1>{baslik}</h1>
      <p className="etiket -mt-2">{etiket}</p>
      <DonemUyarisi />
      {giris}
      <nav aria-label="Bu sayfada"><ol>{sorular.map((s) => <li key={s.id} className="mb-0"><a href={`#${s.id}`} className="inline-flex min-h-11 items-center">{s.soru}</a></li>)}</ol></nav>
      {sorular.map((s, i) => (
        <section key={s.id} aria-labelledby={s.id}>
          <h2 id={s.id}>{s.soru}</h2>
          <p className="border-l-4 border-bronz bg-kart p-3"><span className="etiket mr-1.5">Kısa yanıt</span>{s.yanit}</p>
          {s.govde}
          {i === 1 && <AdSlot yer="icerik" />}
        </section>
      ))}
      {sonra}
      <p><Link href="/tercih-rehberi/" prefetch={false}>KPSS tercih rehberi: tercih adımları, nitelik kodları ve taban puan</Link></p>
    </article>
  );
}
