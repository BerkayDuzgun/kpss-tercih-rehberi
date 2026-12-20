import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Kullanım koşulları – Kadro Metre", "Sitenin resmî bir ÖSYM hizmeti olmadığına ilişkin açıklama, sorumluluk reddi ve kullanım kuralları.", "/kullanim-kosullari/");
export default function Sayfa() {
  return <article className="yazi"><h1>Kullanım koşulları</h1>
    <p className="etiket -mt-2">Kadro Metre · resmî hizmet değildir</p>
    <p className="border-l-4 border-kehribar bg-kehribar-zemin p-3"><strong>Bu site ÖSYM, Millî Eğitim Bakanlığı veya kadro ilan eden herhangi bir kamu kurumunun resmî hizmeti değildir ve bu kurumlarla bağı yoktur.</strong></p>
    <h2>Taslak niteliği</h2>
    <p>Hazırladığınız liste hiçbir kuruma iletilmez. Tercihler yalnızca ÖSYM Aday İşlemleri Sistemi üzerinden, ilgili dönemin tercih süresi içinde yapılır.</p>
    <h2>Verilerin doğruluğu</h2>
    <p>Tablolar resmî PDF dosyalarından otomatik olarak aktarılır ve denetlenir; yine de aktarım hatası, kılavuzda sonradan yapılan düzeltmeler veya güncelleme gecikmesi olabilir. Kadro kodunu, nitelik şartlarını ve kontenjanı tercih öncesinde güncel kılavuzdan doğrulamak adayın sorumluluğundadır.</p>
    <h2>Puan karşılaştırmaları</h2>
    <p>Gösterilen en düşük ve en yüksek puanlar geçmiş yerleştirmeye aittir. Yerleşme olasılığı, garanti veya danışmanlık hizmeti sunulmaz.</p>
    <h2>Kullanım</h2>
    <p>Site kişisel tercih hazırlığı için ücretsizdir. Sunucuyu zorlayacak sıklıkta otomatik istek göndermeyin. Kaynak kodu MIT lisansıyla paylaşılmıştır; resmî kurumların adını ve logosunu kullanarak yanıltıcı kopyalar oluşturmayın.</p></article>;
}
