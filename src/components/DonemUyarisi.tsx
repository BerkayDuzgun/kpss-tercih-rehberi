import { ACIK_AD, ACIK_K, SINAV_YILI } from "@/lib/donem";
/** Açık dönemin tercih tarihleri ve ücreti kaynaklarımızda yok: rehber sayfalarının başında açıkça söylenir (uydurma tarih yazılmaz) */
export function DonemUyarisi({ className = "" }: { className?: string }) {
  return (
    <p data-donem-uyarisi className={`border-l-2 border-kehribar bg-kehribar-zemin px-3 py-2 text-sm ${className}`}>
      <b>{ACIK_AD} tercih tarihleri ve ücreti bu sitede yer almaz.</b> Bu dönem için arşivimizde yalnızca kadro tabloları ve kod listeleri var; kılavuzun tarih ve ücret yazan genel bölümü yoktur. Güncel tarihleri{" "}
      <a href="https://www.osym.gov.tr" rel="noopener" target="_blank" className="font-semibold text-lacivert underline underline-offset-4">osym.gov.tr</a> adresindeki {ACIK_AD} duyurusundan kontrol edin. {SINAV_YILI} KPSS Lisans kılavuzuna göre (madde 5.1) bu sınavdan sonraki ilk yerleştirmede ({ACIK_AD}) yerleştirme ücreti alınmaz; ön lisans ve ortaöğretim puanıyla tercih yapacaksanız ücreti {ACIK_K} kılavuzundan kontrol edin.
    </p>
  );
}
