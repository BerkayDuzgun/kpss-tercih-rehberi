"use client";
import { BookOpen, ClipboardList, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SITE } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { TERCIH_SINIRI, useListe, useOnay, yaz } from "@/lib/store";

const abonesiz = () => () => {};
const useHazir = () => useSyncExternalStore(abonesiz, () => true, () => false);

function Rozet({ n }: { n: number }) {
  return n > 0 ? <b aria-hidden className="absolute -top-2 left-3 min-w-5 rounded-sm bg-bronz px-1 text-center text-xs leading-5 text-white">{n}</b> : null;
}

export function UstCubuk() {
  const yol = usePathname(), n = useListe().length;
  const bag = (h: string, ad: string) => (
    <Link className={`dg rounded-none border-b-2 px-3 ${yol === h ? "border-bronz text-lacivert" : "border-transparent text-soluk hover:text-lacivert"}`} href={h}
      aria-current={yol === h ? "page" : undefined}>{ad}</Link>);
  return (
    <header className="yazdirma border-b border-cizgi bg-kart">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4">
        <Link href="/" className="mr-auto flex min-h-14 items-center" aria-label="Kadro Metre ana sayfa"><BrandLogo tur="tam" ton="acik" boyut={28} /></Link>
        <nav aria-label="Ana menü" className="hidden md:flex">
          {bag("/", "Kadro ara")}{bag("/nitelik-kodlari/", "Nitelik kodları")}
          {bag("/tercihlerim/", `Tercihlerim ${n}/${TERCIH_SINIRI}`)}{bag("/sss/", "Rehber")}
        </nav>
        <Link href="/tercihlerim/" className="dg-sade gap-1.5 px-3 font-mono md:hidden" aria-label={`Tercihlerim, ${n} / ${TERCIH_SINIRI}`}>
          <ClipboardList size={18} aria-hidden />{n}/{TERCIH_SINIRI}</Link>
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
    <nav aria-label="Alt menü" className="yazdirma fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-cizgi-koyu bg-kart pb-[env(safe-area-inset-bottom)] md:hidden">
      <Link href="/" className={sinif(yol === "/")} aria-current={yol === "/" ? "page" : undefined}><Search size={21} />Ara</Link>
      {yol === "/"
        ? <button className={sinif(false)} onClick={() => window.dispatchEvent(new Event("kpss:filtre"))}><span className="relative"><SlidersHorizontal size={21} /><Rozet n={filtre} /></span>Filtrele{filtre > 0 && <span className="sr-only">, {filtre} etkin filtre</span>}</button>
        : <Link href="/?filtre=1" className={sinif(false)}><SlidersHorizontal size={21} />Filtrele</Link>}
      <Link href="/tercihlerim/" className={sinif(yol.startsWith("/tercihlerim"))} aria-current={yol.startsWith("/tercihlerim") ? "page" : undefined}>
        <span className="relative"><ClipboardList size={21} /><Rozet n={liste} /></span>Tercihlerim{liste > 0 && <span className="sr-only">, {liste} tercih</span>}</Link>
      <Link href="/sss/" className={sinif(yol.startsWith("/sss"))} aria-current={yol.startsWith("/sss") ? "page" : undefined}><BookOpen size={21} />Rehber</Link>
    </nav>
  );
}

export function CerezBandi() {
  const onay = useOnay(), hazir = useHazir();
  if (!hazir || onay !== "bekliyor") return null;
  return (
    <div role="region" aria-label="Çerez bilgilendirmesi" className="yazdirma fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-40 border-t border-cizgi-koyu bg-kart px-4 py-2 shadow-[0_-4px_12px_rgb(0_0_0/.06)] md:bottom-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1">
        <p className="flex-1 text-sm">Tercih taslağınız ve puanınız yalnızca bu cihazda saklanır. {SITE.adClient ? "Reklam çerezleri onay vermeden yüklenmez." : "İzleme veya reklam çerezi yoktur."}{" "}
          <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="/cerez-politikasi/">Çerez politikası</Link></p>
        <div className="flex gap-2">{SITE.adClient
          ? <><button className="dg-sade" onClick={() => yaz("cerez", "gerekli")}>Yalnızca gerekli</button><button className="dg-ana" onClick={() => yaz("cerez", "kabul")}>Kabul et</button></>
          : <button className="dg-ana" onClick={() => yaz("cerez", "gerekli")}>Tamam</button>}</div>
      </div>
    </div>
  );
}

export function OnayiSifirla() {
  return <button className="dg-sade" onClick={() => { yaz("cerez", "bekliyor"); location.reload(); }}>Çerez tercihimi yeniden sor</button>;
}
