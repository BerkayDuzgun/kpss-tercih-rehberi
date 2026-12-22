/** Açık dönemin tercih tarihleri ve ücreti kaynaklarımızda yok: rehber sayfalarının başında açıkça söylenir (uydurma tarih yazılmaz) */
export function DonemUyarisi({ className = "" }: { className?: string }) {
  return (
    <p data-donem-uyarisi className={`border-l-2 border-kehribar bg-kehribar-zemin px-3 py-2 text-sm ${className}`}>
      <b>KPSS-2026/2 tercih tarihleri ve ücreti bu sitede yer almaz.</b> Bu dönem için arşivimizde yalnızca kadro tabloları ve kod listeleri var; kılavuzun tarih ve ücret yazan genel bölümü yoktur. Güncel tarihleri{" "}
      <a href="https://www.osym.gov.tr" rel="noopener" target="_blank" className="font-semibold text-lacivert underline underline-offset-4">osym.gov.tr</a> adresindeki KPSS-2026/2 duyurusundan kontrol edin. 2026 KPSS Lisans kılavuzuna göre (madde 5.1) bu sınavdan sonraki ilk yerleştirmede (KPSS-2026/2) yerleştirme ücreti alınmaz; ön lisans ve ortaöğretim puanıyla tercih yapacaksanız ücreti 2026/2 kılavuzundan kontrol edin.
    </p>
  );
}
