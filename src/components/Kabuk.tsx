"use client";
import { BookOpen, Bot, ClipboardList, Search, SlidersHorizontal } from "@/components/Ikon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { reklamReddiniIsle } from "@/lib/reklam";
import { TERCIH_SINIRI, useListe, useOnay, yaz } from "@/lib/store";


function Rozet({ n }: { n: number }) {
  return n > 0 ? <b aria-hidden className="absolute -top-2 left-3 min-w-5 rounded-full bg-bronz-marka px-1 text-center text-xs leading-5 text-[#102438]">{n}</b> : null;
}

/** Marka bandı: koyu lacivert, logo + menü + tercih sayacı. Ana sayfada araç paneli aynı renkte devam eder */
export function UstCubuk() {
  const yol = usePathname(), n = useListe().length;
  const bag = (h: string, ad: string, genis = false) => (
    <Link className={`dg gecis rounded-none border-b-2 px-3 ${genis ? "hidden xl:inline-flex" : ""} ${yol === h ? "border-bronz-marka text-marka-metin" : "border-transparent text-marka-soluk hover:text-marka-metin"}`} href={h} prefetch={false}
      aria-current={yol === h ? "page" : undefined}>{ad}</Link>);
  return (
    <header className="yazdirma border-b border-marka-cizgi bg-marka text-marka-metin">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4">
        <Link prefetch={false} href="/" className="mr-auto flex min-h-14 items-center" aria-label="Kadro Yolu KPSS ana sayfa"><BrandLogo tur="tam" ton="koyu" boyut={28} /></Link>
        <nav aria-label="Ana menü" className="hidden md:flex">
          {bag("/", "Kadro ara")}{bag("/kadro-robotu/", "Kadro robotu")}{bag("/puan-hesapla/", "Net hesapla")}{bag("/kpss-nasil-isler/", "KPSS nasıl işler?")}{bag("/nitelik-kodlari/", "Nitelik kodları", true)}{bag("/kpss-2027-takvimi/", "2027 takvimi", true)}{bag("/sss/", "SSS", true)}
        </nav>
        <Link prefetch={false} href="/tercihlerim/" aria-current={yol.startsWith("/tercihlerim") ? "page" : undefined}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border px-3 font-mono text-sm font-semibold ${yol.startsWith("/tercihlerim") ? "border-kart bg-kart text-lacivert" : "border-marka-cizgi text-marka-metin hover:border-bronz-marka"}`}
          aria-label={`Tercihlerim ${n}/${TERCIH_SINIRI}`}>
          <ClipboardList size={18} aria-hidden /><span className="hidden font-sans lg:inline">Tercihlerim</span>{" "}{n}/{TERCIH_SINIRI}</Link>
      </div>
    </header>
  );
}

export function AltCubuk() {
  const yol = usePathname(), liste = useListe().length;
  const [filtre, setFiltre] = useState(0);
  useEffect(() => {
    const f = (e: Event) => setFiltre((e as CustomEvent<number>).detail);
    window.addEventListener("kpss:filtre-sayisi", f);
    return () => window.removeEventListener("kpss:filtre-sayisi", f);
  }, []);
  const sinif = (a: boolean) => `relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium ${a ? "text-lacivert after:absolute after:inset-x-6 after:top-0 after:h-0.5 after:bg-bronz" : "text-soluk"}`;
  return (
    <nav aria-label="Alt menü" className="yazdirma fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-cizgi-koyu bg-kart pb-[env(safe-area-inset-bottom)] md:hidden">
      <Link prefetch={false} href="/" className={sinif(yol === "/")} aria-current={yol === "/" ? "page" : undefined}><Search size={21} />Ara</Link>
      {yol === "/"
        ? <button className={sinif(false)} onClick={() => window.dispatchEvent(new Event("kpss:filtre"))}><span className="relative"><SlidersHorizontal size={21} /><Rozet n={filtre} /></span>Filtrele{filtre > 0 && <span className="sr-only">, {filtre} etkin filtre</span>}</button>
        : <Link href="/?filtre=1" prefetch={false} className={sinif(false)}><SlidersHorizontal size={21} />Filtrele</Link>}
      <Link prefetch={false} href="/kadro-robotu/" className={sinif(yol.startsWith("/kadro-robotu"))} aria-current={yol.startsWith("/kadro-robotu") ? "page" : undefined}><Bot size={21} />Bölümüm</Link>
      <Link prefetch={false} href="/tercihlerim/" className={sinif(yol.startsWith("/tercihlerim"))} aria-current={yol.startsWith("/tercihlerim") ? "page" : undefined}>
        <span className="relative"><ClipboardList size={21} /><Rozet n={liste} /></span>Tercihlerim{liste > 0 && <span className="sr-only">, {liste} tercih</span>}</Link>
      <Link href="/kpss-nasil-isler/" prefetch={false} className={sinif(yol.startsWith("/kpss-nasil-isler") || yol.startsWith("/tercih-rehberi") || yol.startsWith("/sss") || yol.startsWith("/kpss-2027-takvimi"))} aria-current={yol.startsWith("/kpss-nasil-isler") ? "page" : undefined}><BookOpen size={21} />Rehber</Link>
    </nav>
  );
}

export function CerezBandi() {
  // Bant HTML'de hazır gelir (geç gelip en büyük öğe olmasın); yanıt vermiş kullanıcıda ilk boyamadan önce CSS ile gizlenir (CEREZ_BETIGI)
  const onay = useOnay();
  if (onay !== "bekliyor") return null;
  return (
    <div role="region" aria-label="Çerez bilgilendirmesi" data-cerez-bandi className="yazdirma fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-40 border-t border-cizgi-koyu bg-kart px-4 py-2 shadow-[0_-4px_12px_rgb(0_0_0/.06)] md:bottom-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1">
        {/* 360 px'te iki satır: kısa metin, altında bağlantı ve düğme yan yana (44 px hedefler korunur) */}
        <p className="min-w-[min(100%,18rem)] flex-1 text-sm">{SITE.adClient ? "Google reklam çerezleri yalnızca onayınızla kullanılır; reddederseniz reklam betiği hiç yüklenmez." : "Puanınız bu cihazda kalır; izleme çerezi yok."}</p>
        <div className="ml-auto flex items-center gap-2"><Link className="inline-flex min-h-11 items-center px-1 text-sm underline underline-offset-4" prefetch={false} href="/cerez-politikasi/">Çerez politikası</Link>{SITE.adClient
          ? <><button className="dg-sade" onClick={() => { reklamReddiniIsle(true); yaz("cerez", "gerekli"); }}>Reddet</button><button className="dg-ana" onClick={() => { reklamReddiniIsle(false); yaz("cerez", "kabul"); }}>Kabul et</button></>
          : <button className="dg-ana" onClick={() => yaz("cerez", "gerekli")}>Tamam</button>}</div>
      </div>
    </div>
  );
}

export function OnayiSifirla() {
  return <button className="dg-sade" onClick={() => { yaz("cerez", "bekliyor"); location.reload(); }}>Çerez tercihimi yeniden sor</button>;
}
