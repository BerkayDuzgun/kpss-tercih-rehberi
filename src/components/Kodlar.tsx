"use client";
import { Check, Plus } from "@/components/Ikon";
import Link from "next/link";
import { useEffect, useState } from "react";
import { donemAdi, nitelikler, type Sozluk } from "@/lib/veri";
import { useKodSecimi } from "./KodSecimi";
import { Pencere } from "./Pencere";

let onbellek: Sozluk | null = null;
/** Dönemlere göre nitelik kodu sözlüğü; ilk çağrıda bir kez indirilir */
export function useSozluk() {
  const [s, setS] = useState<Sozluk | null>(onbellek);
  const [hata, setHata] = useState(false);
  useEffect(() => {
    if (s) return;
    let canli = true;
    nitelikler().then((d) => { onbellek = d; if (canli) setS(d); }, () => canli && setHata(true));
    return () => { canli = false; };
  }, [s]);
  return { sozluk: s, hata };
}

/** Kodun türü: öğrenim kodları ilk haneden, özel şartlar ise ÖSYM listesindeki “Bakınız: Başvurma Özel Şartları” yönlendirmesinden anlaşılır */
export function kodTuru(kod: string, metin?: string | null) {
  if (metin?.startsWith("Bakınız")) return "Başvurma özel şartı (tam metni kılavuzda)";
  const b = kod[0];
  return b === "4" ? "Lisans öğrenim şartı" : b === "3" ? "Ön lisans öğrenim şartı" : b === "2" ? "Ortaöğretim öğrenim şartı"
    : b === "1" ? "Cinsiyet şartı" : "Ek nitelik (belge, sertifika, sürücü belgesi, yabancı dil vb.)";
}

function KodAciklama({ kod, donem, sozluk, kapat }: { kod: string; donem: string; sozluk: Sozluk | null; kapat: () => void }) {
  const { secili, degistir } = useKodSecimi();
  const var_ = secili.includes(kod);
  const metin = sozluk?.[donem]?.[kod];
  return (
    <div>
      <p className="etiket">{kodTuru(kod, metin)} · {donemAdi(donem)}</p>
      <p className={`mt-2 text-base leading-relaxed ${sozluk ? "" : "js-gerek"}`}>{sozluk ? metin ?? "Bu kodun açıklaması sitedeki listede bulunamadı; tercih kılavuzunu kontrol edin." : "Yükleniyor…"}</p>
      {metin?.startsWith("Bakınız") && <p className="mt-2 text-sm text-soluk">Şartın tam metni ÖSYM tercih kılavuzunun “Başvurma Özel Şartları” bölümündedir.</p>}
      <button className={`${var_ ? "dg-sade" : "dg-bronz"} mt-4 w-full`} onClick={() => { degistir(kod); if (!var_) kapat(); /* eklenince pencere kapanır: arkadaki “… kodla … göster” düğmesi görünür */ }}>
        {var_ ? <><Check size={18} aria-hidden />Filtrede · çıkarmak için dokunun</> : <><Plus size={18} aria-hidden />{kod} kodunu filtreye ekleyin</>}</button>
      {/* Açıklaması olan her kodun, onu isteyen kadroları ve dönem karşılaştırmasını gösteren sayfası vardır (Yenileme 19 akış bulgusu) */}
      {metin && <Link href={`/nitelik/${kod}/`} prefetch={false} className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-sm font-medium text-lacivert underline underline-offset-4">{kod} kodunu isteyen kadrolar ve taban puanları</Link>}
    </div>
  );
}

/** Dokununca resmî açıklamayı açan kod rozeti */
export function KodRozeti({ kod, donem }: { kod: string; donem: string }) {
  const [acik, setAcik] = useState(false);
  const { secili } = useKodSecimi();
  const { sozluk } = useSozluk();
  return (
    <>
      <button type="button" className="kod" data-secili={secili.includes(kod)} onClick={(e) => { e.stopPropagation(); setAcik(true); }}
        aria-label={`${kod} nitelik kodunun açıklaması`}>{kod}</button>
      {acik && <Pencere baslik={`Nitelik kodu ${kod}`} kapat={() => setAcik(false)}><KodAciklama kod={kod} donem={donem} sozluk={sozluk} kapat={() => setAcik(false)} /></Pencere>}
    </>
  );
}
