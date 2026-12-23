import { ACIK_AD, ACIK_YAYIN, GECMIS_K, SONUC_K } from "@/lib/donem";
import { VERI_TARIHI } from "@/lib/acilis";
import { tarih } from "@/lib/bicim";

/** Sayfanın ilk ekranında verinin dönemi ve son güncelleme günü (yalnızca sunucuda: VERI_TARIHI derlemede okunur) */
export const veriTarihiMetni = () => tarih(new Date(`${VERI_TARIHI}T12:00:00`));

export function VeriKunyesi({ koyu = false, className = "" }: { koyu?: boolean; className?: string }) {
  const vurgu = koyu ? "text-marka-metin" : "text-metin";
  return (
    <p data-kunye className={`text-xs leading-snug sm:text-sm ${koyu ? "text-marka-soluk" : "text-soluk"} ${className}`}>
      {/* Telefonda tek satır (ilk kart ilk ekranda kalsın); geniş ekranda tabanların dönemi de yazılır */}
      <span className="sm:hidden">Veri: <b className={vurgu}>{ACIK_AD}</b> kadroları</span>
      <span className="hidden sm:inline">Veri: ÖSYM <b className={vurgu}>{ACIK_AD}</b> kadro tabloları ({ACIK_YAYIN}), <b className={vurgu}>{SONUC_K}</b> ve <b className={vurgu}>{GECMIS_K}</b> taban puanları</span> · Güncelleme: <time dateTime={VERI_TARIHI}>{veriTarihiMetni()}</time>
    </p>
  );
}
