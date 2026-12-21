"use client";
import { useSyncExternalStore } from "react";
import type { Kayit } from "@/lib/store";
import { ACIK, SEVIYE, SEVIYELER, donemAdi, puan, tarih, okunur, yer, type Kadro, type Seviye } from "@/lib/veri";
import { BrandLogo } from "./BrandLogo";

const abone = () => () => {};
/** Tarih yalnızca istemcide hesaplanır; sunucu çıktısı boş kalır, böylece hydration uyumsuzluğu olmaz */
const useBugun = () => useSyncExternalStore(abone, () => tarih(new Date()), () => "");

const hucre = "border border-black px-1.5 py-1 text-left align-top";

/** Yalnızca yazdırmada görünen sade, resmî kılavuz düzeninde tercih tablosu */
export function TercihYazdir({ liste, harita, puanlar }: {
  liste: Kayit[]; harita: Map<string, Kadro> | null; puanlar: Partial<Record<Seviye, number>>;
}) {
  const bugun = useBugun();
  const turler = SEVIYELER.filter((s) => liste.some((x) => x.s === s));
  return (
    <div className="hidden text-[10pt] leading-snug text-black print:block">
      <div className="flex items-end justify-between gap-4 border-b border-black pb-2">
        <BrandLogo tur="tam" ton="acik" boyut={28} />
        <p className="text-right">
          KPSS tercih taslağı · {donemAdi(ACIK)}<br />
          Yazdırma tarihi: <span className="tabular-nums">{bugun || "—"}</span>
        </p>
      </div>
      <p className="mt-2 tabular-nums">
        {turler.map((s, i) => (
          <span key={s}>{i > 0 && " · "}{SEVIYE[s].puan} puanınız: {puanlar[s] != null ? puan(puanlar[s]) : "—"}</span>
        ))}
      </p>
      <table className="mt-3 w-full border-collapse text-[10pt] tabular-nums [overflow-wrap:normal] [word-break:normal]">
        <thead>
          <tr>
            <th scope="col" className={`${hucre} w-[3.5em]`}>Sıra No</th>
            <th scope="col" className={`${hucre} w-[5.5em]`}>Kadro Kodu</th>
            <th scope="col" className={hucre}>Kurum</th>
            <th scope="col" className={hucre}>Kadro Unvanı</th>
            <th scope="col" className={hucre}>İl/İlçe</th>
            <th scope="col" className={`${hucre} w-[4.5em]`}>Puan Türü</th>
          </tr>
        </thead>
        <tbody>
          {liste.map((x, i) => {
            const k = harita?.get(x.kod);
            return (
              <tr key={x.kod}>
                <td className={hucre}>{i + 1}</td>
                <td className={`${hucre} font-mono whitespace-nowrap`}>{x.kod}</td>
                {k ? <>
                  <td className={hucre}>{okunur(k.kurum)}</td>
                  <td className={hucre}>{okunur(k.unvan)}</td>
                  <td className={hucre}>{yer(k)}</td>
                </> : <td className={hucre} colSpan={3}>Güncel {donemAdi(ACIK)} tablolarında bulunamadı.</td>}
                <td className={hucre}>{SEVIYE[x.s].puan}</td>
              </tr>);
          })}
        </tbody>
      </table>
      <p className="mt-3 text-[8pt]">Taslaktır. Resmî tercih yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır.</p>
    </div>
  );
}
