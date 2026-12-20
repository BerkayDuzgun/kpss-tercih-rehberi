"use client";
import { useEffect, useRef } from "react";
import { SITE } from "@/lib/site";
import { useOnay } from "@/lib/store";

/** Kimlik tanımlı değilse hiçbir şey çizmez; reklam betiği yalnızca çerez onayıyla yüklenir. */
export function AdSlot() {
  const onay = useOnay(), istendi = useRef(false);
  const acik = !!SITE.adClient && !!SITE.adSlot;
  useEffect(() => {
    if (!acik || onay !== "kabul" || istendi.current) return;
    istendi.current = true;
    if (!document.getElementById("adsense")) {
      const s = document.createElement("script");
      s.id = "adsense"; s.async = true; s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adClient}`;
      document.head.append(s);
    }
    const w = window as unknown as { adsbygoogle?: object[] };
    (w.adsbygoogle ??= []).push({});
  }, [acik, onay]);
  if (!acik) return null;
  return (
    <aside aria-label="Reklam" className="yazdirma my-6 min-h-[250px]">
      <ins className="adsbygoogle" style={{ display: "block", minHeight: 250 }} data-ad-client={SITE.adClient} data-ad-slot={SITE.adSlot}
        data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
