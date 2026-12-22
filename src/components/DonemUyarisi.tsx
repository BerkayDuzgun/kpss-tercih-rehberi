/** Açık dönemin tercih tarihleri ve ücreti kaynaklarımızda yok: rehber sayfalarının başında açıkça söylenir (uydurma tarih yazılmaz) */
export function DonemUyarisi({ className = "" }: { className?: string }) {
  return (
    <p data-donem-uyarisi className={`border-l-2 border-kehribar bg-kehribar-zemin px-3 py-2 text-sm ${className}`}>
      <b>KPSS-2026/2 tercih tarihleri ve ücreti bu sitede yer almaz.</b> Sitemizdeki kaynaklar bu dönemin kadro ve kod listeleridir; kılavuzun tarih ve ücret yazan genel bölümü arşivimizde yoktur. Güncel tarih ve ücreti{" "}
      <a href="https://www.osym.gov.tr" rel="noopener" target="_blank" className="font-semibold text-lacivert underline underline-offset-4">osym.gov.tr</a> adresindeki KPSS-2026/2 duyurusundan kontrol edin.
    </p>
  );
}
