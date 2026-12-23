import { ACIK_K } from "@/lib/donem";
import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("İletişim – Kadro Yolu", "Veri hatası bildirimi ve öneriler için iletişim bilgileri.", "/iletisim/");
export default function Sayfa() {
  return <article className="yazi"><h1>İletişim</h1>
    <p className="etiket -mt-2">Veri hatası bildirimi</p>
    <p>Bir kadronun bilgisi kılavuzla uyuşmuyorsa lütfen şu üç bilgiyi gönderin:</p>
    <ol><li>Dönem ve 9 haneli kadro kodu (ör. {ACIK_K} · 302010101)</li><li>Sitede gördüğünüz değer</li><li>Kılavuzdaki doğru değer ve sayfa numarası</li></ol>
    {SITE.email
      ? <><p>E-posta: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        <p>Veri hatası bildirimi, sitenin kullanımıyla ilgili sorun ve öneriler için yazabilirsiniz. Doğrulanan hatalar veride düzeltilir.</p></>
      : <><p>Hata bildirimlerini sitenin herkese açık kaynak deposunda <a href="https://github.com/BerkayDuzgun/kpss-tercih-rehberi/issues" target="_blank" rel="noopener noreferrer">GitHub Issues</a> sayfasından iletebilirsiniz.</p>
        <p>Bu sayfadaki yazılar herkese açıktır; kişisel bilgi yazmayın.</p></>}
    <h2>Bize ulaşmanız gerekmeyen konular</h2>
    <p>Tercih onayı, şifre, sonuç belgesi ve atama işlemleri için yetkili kurumlar ÖSYM ile kadroyu ilan eden kurumdur. Lütfen T.C. kimlik numaranızı, aday şifrenizi veya sonuç belgenizi göndermeyin.</p></article>;
}
