import { ACIK, ACIK_AD, KILAVUZ, KILAVUZ_DONEMI, KILAVUZ_TERCIH, KILAVUZ_TERCIH_SON, SINAV_YILI } from "@/lib/donem";
/**
 * Açık dönemin tercih süresi ve ücret durumu (rehber sayfalarının başında). Kaynak: açık dönemin tercih kılavuzu, madde 3.1;
 * KPSS-2026/2 kılavuzunda yerleştirme ücreti hükmü yoktur. Kılavuz açık dönemin değilse tarih yazılmaz (uydurma tarih olmaz).
 */
export function DonemUyarisi({ className = "" }: { className?: string }) {
  const bag = "font-semibold text-lacivert underline underline-offset-4";
  return (
    <p data-donem-uyarisi className={`border-l-2 border-kehribar bg-kehribar-zemin px-3 py-2 text-sm ${className}`}>
      {KILAVUZ_DONEMI === ACIK ? <>
        <b>{ACIK_AD} tercihleri {KILAVUZ_TERCIH} tarihlerinde alındı; süre {KILAVUZ_TERCIH_SON}&apos;da sona erdi</b> (<a href={KILAVUZ} rel="noopener" target="_blank" className={bag}>{ACIK_AD} Tercih Kılavuzu</a>, madde 3.1).
        {" "}Bu kılavuzda yerleştirme ücretine ilişkin bir hüküm yer almıyor; {SINAV_YILI} KPSS Lisans kılavuzuna göre (madde 5.1) sınavdan sonraki ilk yerleştirmede ({ACIK_AD}) yerleştirme ücreti alınmaz.
        {" "}Sonuç ve sonraki dönem duyuruları için <a href="https://www.osym.gov.tr" rel="noopener" target="_blank" className={bag}>osym.gov.tr</a> adresini izleyiniz.
      </> : <>
        <b>{ACIK_AD} tercih tarihleri ve ücreti bu sitede yer almaz.</b> Bu dönemin tercih kılavuzu arşivimizde yok. Güncel tarihleri{" "}
        <a href="https://www.osym.gov.tr" rel="noopener" target="_blank" className={bag}>osym.gov.tr</a> adresindeki {ACIK_AD} duyurusundan kontrol ediniz.
      </>}
    </p>
  );
}
