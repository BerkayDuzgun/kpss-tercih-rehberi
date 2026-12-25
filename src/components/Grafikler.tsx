import { GECMIS_AD, GECMIS_K } from "@/lib/donem";
import { CircleAlert, CircleCheck } from "@/components/Ikon";
import { DURUM_METNI, SONUC, donemAdi, fark, puan, puanDurumu, sayi, seyirFarki, type Kadro } from "@/lib/veri";

/* El yazımı SVG grafikler: kütüphane yok, renkler yalnızca tema token'larından (açık/koyu/yazdırma) */

const sinirla = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Ölçek: en düşük, en yüksek ve aday puanını kapsar; küçük pay bırakır, 50–100 dışına çıkmaz */
function olcek(min: number, max: number, aday: number | null) {
  let lo = Math.min(min, aday ?? min), hi = Math.max(max, aday ?? max);
  const pay = Math.max((hi - lo) * 0.08, 0.5);
  lo = Math.max(50, lo - pay); hi = Math.min(100, hi + pay);
  if (hi - lo < 1e-9) { lo = Math.max(50, lo - 1); hi = Math.min(100, hi + 1); }
  return (n: number) => sinirla(((n - lo) / (hi - lo)) * 100, 0, 100);
}

/** Yüzde konumdaki etiketi kenarlardan taşırmadan hizalar */
const hiza = (x: number) => (x < 12 ? "translateX(0)" : x > 88 ? "translateX(-100%)" : "translateX(-50%)");

/** 2026/1 en düşük–en yüksek aralığı ve üzerinde adayın puanı */
export function AralikCubugu({ min, max, aday, kucuk }: { min: number | null; max: number | null; aday: number | null; kucuk?: boolean }) {
  if (min === null || max === null) return null;
  const alt = Math.min(min, max), ust = Math.max(min, max);
  const x = olcek(alt, ust, aday);
  const x1 = x(alt), x2 = x(ust), tek = ust - alt < 1e-9;
  const durum = aday === null ? null : aday >= alt ? "ustunde" : "altinda";
  const xa = aday === null ? null : x(aday);
  const etiket = `${donemAdi(SONUC)} yerleşme puanı aralığı: en düşük ${puan(alt)}, en yüksek ${puan(ust)}`
    + (aday !== null && durum ? `. Puanınız ${puan(aday)}, tabanın ${durum === "ustunde" ? "üstünde" : "altında"}, fark ${fark(Math.abs(aday - alt))} puan` : "");
  const cubukY = kucuk ? 13 : 28, cubukH = kucuk ? 6 : 10;
  const yukseklik = kucuk ? 28 : 44;

  return (
    <div role="img" aria-label={etiket} className="min-w-0">
      <div className="relative" style={{ height: yukseklik }}>
        {!kucuk && xa !== null && (
          <span aria-hidden className={`absolute top-0 text-xs leading-none font-semibold whitespace-nowrap ${durum === "ustunde" ? "text-ustunde" : "text-altinda"}`}
            style={{ left: `${xa}%`, transform: hiza(xa) }}>Puanınız <span className="font-mono">{puan(aday)}</span></span>
        )}
        <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 100 ${yukseklik}`} preserveAspectRatio="none">
          <rect x={0} y={cubukY} width={100} height={cubukH} className="fill-cizgi" />
          {tek
            ? <line x1={x1} x2={x1} y1={cubukY - 3} y2={cubukY + cubukH + 3} className="stroke-lacivert" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            : <rect x={x1} y={cubukY} width={Math.max(x2 - x1, 0.5)} height={cubukH} className="fill-lacivert" />}
          {xa !== null && (
            <line x1={xa} x2={xa} y1={cubukY - (kucuk ? 5 : 7)} y2={cubukY + cubukH + (kucuk ? 5 : 3)}
              className={durum === "ustunde" ? "stroke-ustunde" : "stroke-altinda"} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          )}
        </svg>
        {xa !== null && (
          /* Üçgen işaret: oran bozulmasın diye ayrı, sabit boyutlu SVG */
          <svg aria-hidden width={10} height={7} viewBox="0 0 10 7" className="absolute -translate-x-1/2"
            style={{ left: `${xa}%`, top: cubukY - (kucuk ? 12 : 14) }}>
            <path d="M0 0 H10 L5 7 Z" className={durum === "ustunde" ? "fill-ustunde" : "fill-altinda"} />
          </svg>
        )}
      </div>
      {!kucuk && (
        <div aria-hidden className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-soluk">
          {tek
            ? <span>Tek puan <b className="font-mono font-semibold text-metin">{puan(alt)}</b></span>
            : <><span>En düşük <b className="font-mono font-semibold text-metin">{puan(alt)}</b></span><span>En yüksek <b className="font-mono font-semibold text-metin">{puan(ust)}</b></span></>}
        </div>
      )}
    </div>
  );
}

/** Kadro ile yerleşen arasındaki dolu/boş oranı: 20 kadroya kadar hücre hücre, üstünde oransal tek çubuk */
export function DolulukSeridi({ kadro, yerlesen }: { kadro: number; yerlesen: number | null }) {
  if (yerlesen === null || kadro <= 0) return null;
  const dolu = sinirla(yerlesen, 0, kadro), bos = kadro - dolu;
  const etiket = `${sayi(kadro)} kadronun ${sayi(dolu)} tanesi doldu, ${sayi(bos)} tanesi boş kaldı`;
  const hucreli = kadro <= 20;
  return (
    <div role="img" aria-label={etiket} className="min-w-0">
      {hucreli
        ? <svg aria-hidden className="block h-4 max-w-full" width={kadro * 22 - 4} viewBox={`0 0 ${kadro * 22 - 4} 16`} preserveAspectRatio="none">
            {Array.from({ length: kadro }, (_, i) => (
              <rect key={i} x={i * 22 + 0.5} y={0.5} width={17} height={15}
                className={i < dolu ? "fill-lacivert stroke-lacivert" : "fill-kart stroke-cizgi-koyu"} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        : <svg aria-hidden className="block h-4 w-full" viewBox="0 0 100 16" preserveAspectRatio="none">
            <rect x={0} y={0.5} width={100} height={15} className="fill-kart stroke-cizgi-koyu" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <rect x={0} y={0.5} width={(dolu / kadro) * 100} height={15} className="fill-lacivert" />
          </svg>}
      <p aria-hidden className="mt-1 text-xs text-soluk">
        <b className="font-semibold text-metin">{sayi(dolu)}/{sayi(kadro)}</b> dolu · <b className="font-semibold text-metin">{sayi(bos)}</b> boş
      </p>
    </div>
  );
}

/** Puan durumu rozeti: sitenin her yerinde bu tek bileşen (renkli zemin + simge + metin + işaretli fark) */
export function DurumIsareti({ k, aday, kisa }: { k: Kadro; aday: number | null; kisa?: boolean }) {
  const d = puanDurumu(k, aday);
  if (!d) return null;
  const Ikon = d.durum === "ustunde" ? CircleCheck : CircleAlert;
  return (
    <span className="durum" data-durum={d.durum}>
      <Ikon size={16} aria-hidden className="shrink-0" />
      <span className={kisa ? "sr-only" : undefined}>{DURUM_METNI[d.durum]}</span>
      <span className="font-mono font-semibold whitespace-nowrap tabular-nums">{d.durum === "ustunde" ? "+" : "−"}{fark(d.fark)}<span className="sr-only"> puan</span></span>
    </span>
  );
}

/** Dönem başına “2025/2” gibi kısa ad */
const kisaDonem = (d: string) => d.replace("-", "/");
const isaretli = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${fark(Math.abs(n))}`;

/** Kartta tek satır: önceki dönemden son döneme en düşük puan değişimi. Yaklaşık eşleşme ≈ ile işaretlenir. */
export function SeyirSatiri({ k }: { k: Kadro }) {
  const s = seyirFarki(k);
  if (!s) return null;
  const y = (d: { yaklasik: boolean }) => (d.yaklasik ? "≈" : "");
  return (
    <p className="text-xs text-soluk" data-seyir>
      <span className="etiket">En düşük puanın değişimi</span>{" "}
      <span className="font-mono tabular-nums">{kisaDonem(s.onceki.donem)} {y(s.onceki)}{puan(s.onceki.min!)} → {kisaDonem(s.son.donem)} {y(s.son)}{puan(s.son.min!)}</span>{" "}
      <b className="font-mono font-semibold text-metin tabular-nums">({isaretli(s.fark)})</b>
      {(s.onceki.yaklasik || s.son.yaklasik) && <span className="sr-only">; ≈ benzer kadronun puanı demektir</span>}
    </p>
  );
}

/** Ayrıntıda dönemlere göre en küçük / en büyük puan tablosu ve iki dönem arası fark */
export function SeyirTablosu({ k }: { k: Kadro }) {
  if (!k.seyir.length) return null;
  return (
    <section className="mt-5" data-seyir-tablo>
      <h3 className="text-sm font-semibold text-lacivert">Dönemlere göre en düşük puan</h3>
      <div className="mt-2 overflow-x-auto" role="region" aria-label="Dönemlere göre en düşük puan" tabIndex={0}>
        <table className="w-full min-w-[20rem] text-sm">
          <thead className="text-left text-xs text-soluk">
            <tr><th scope="col" className="py-1 pr-3 font-medium">Dönem</th><th scope="col" className="py-1 pr-3 font-medium">Eşleşme</th>
              <th scope="col" className="py-1 pr-3 text-right font-medium">En düşük</th><th scope="col" className="py-1 pr-3 text-right font-medium">En yüksek</th><th scope="col" className="py-1 text-right font-medium">Fark</th></tr>
          </thead>
          <tbody className="divide-y divide-cizgi border-t border-cizgi">
            {k.seyir.map((d, i) => {
              const o = k.seyir[i - 1];
              const f = o && o.min !== null && d.min !== null ? d.min - o.min : null;
              return (
                <tr key={d.donem}>
                  <th scope="row" className="py-1.5 pr-3 text-left font-mono font-semibold">{kisaDonem(d.donem)}</th>
                  <td className="py-1.5 pr-3 text-xs text-soluk">{k.donem === d.donem ? "bu kadro" : d.yaklasik ? "≈ kurum, unvan, il" : d.ilceli ? "aynı bölüm kodu ve ilçe" : "aynı bölüm kodlu"}{d.kadro > 1 ? ` · ${sayi(d.kadro)} kadro` : ""}</td>
                  <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{d.min === null ? "—" : puan(d.min)}</td>
                  <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{d.max === null ? "—" : puan(d.max)}</td>
                  <td className="py-1.5 text-right font-mono tabular-nums">{f === null ? "—" : isaretli(f)}</td>
                </tr>);
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-soluk">{GECMIS_K} değerleri ÖSYM {GECMIS_AD} en küçük ve en büyük puan listesinden, bölüm kodları aynı dönemin kadro tablosundan gelir. Önce aynı kurum, unvan, il, (varsa) ilçe ve aynı anlamlı bölüm kodlu kadro aranır; bulunamazsa yalnızca kurum, unvan ve il eşleşir ve değer ≈ ile işaretlenir.</p>
    </section>
  );
}
