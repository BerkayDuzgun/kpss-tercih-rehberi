"use client";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { useListe } from "@/lib/store";
import { ACIK, kadrolar, okunur, yer, type Kadro } from "@/lib/veri";

/** Hizmet çalışanını sayfa yüklendikten sonra kaydeder; ilk açılışla yarışmaz */
export function UygulamaKaydi() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const kaydet = () => { navigator.serviceWorker.register(`${SITE.base}/sw.js`, { scope: `${SITE.base}/`, updateViaCache: "none" }).catch(() => { /* gizli mod: site normal çalışır */ }); };
    if (document.readyState === "complete") { const t = setTimeout(kaydet, 1500); return () => clearTimeout(t); }
    window.addEventListener("load", kaydet, { once: true });
    return () => window.removeEventListener("load", kaydet);
  }, []);
  return null;
}

/** Çevrimdışı sayfadaki kısa taslak: adlar kayıtlı veriden, veri yoksa yalnızca kodlar */
export function KayitliListe() {
  const liste = useListe();
  const [m, setM] = useState<Map<string, Kadro>>(new Map());
  useEffect(() => {
    let canli = true;
    for (const s of new Set(liste.map((x) => x.s))) kadrolar(s).then((l) => canli && setM((o) => new Map([...o, ...l.filter((k) => k.donem === ACIK).map((k) => [k.kod, k] as const)])), () => { /* veri kayıtlı değil */ });
    return () => { canli = false; };
  }, [liste]);
  if (!liste.length) return <p className="text-soluk">Kayıtlı tercihiniz yok.</p>;
  return (
    <section><h2>Kayıtlı taslağınız ({liste.length} kadro)</h2>
      <ol>{liste.map((x) => { const k = m.get(x.kod); return <li key={x.kod} className="mb-1"><span className="font-mono font-semibold">{x.kod}</span>{k && <> {okunur(k.unvan)}, {okunur(k.kurum)} ({yer(k)})</>}</li>; })}</ol></section>
  );
}
