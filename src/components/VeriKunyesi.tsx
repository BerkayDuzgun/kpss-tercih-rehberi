import { VERI_TARIHI } from "@/lib/acilis";
import { tarih } from "@/lib/bicim";

/** Sayfanın ilk ekranında verinin dönemi ve son güncelleme günü (yalnızca sunucuda: VERI_TARIHI derlemede okunur) */
export const veriTarihiMetni = () => tarih(new Date(`${VERI_TARIHI}T12:00:00`));

export function VeriKunyesi({ koyu = false, className = "" }: { koyu?: boolean; className?: string }) {
  const vurgu = koyu ? "text-marka-metin" : "text-metin";
  return (
    <p data-kunye className={`text-xs leading-snug sm:text-sm ${koyu ? "text-marka-soluk" : "text-soluk"} ${className}`}>
      {/* Telefonda tek satır (ilk kart ilk ekranda kalsın); geniş ekranda tabanların dönemi de yazılır */}
      <span className="sm:hidden">Veri: <b className={vurgu}>KPSS-2026/2</b> kadroları</span>
      <span className="hidden sm:inline">Veri: ÖSYM <b className={vurgu}>KPSS-2026/2</b> kadro tabloları (Aralık 2026), <b className={vurgu}>2026/1</b> ve <b className={vurgu}>2025/2</b> taban puanları</span> · Güncelleme: <time dateTime={VERI_TARIHI}>{veriTarihiMetni()}</time>
    </p>
  );
}
