import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Hakkında ve veri kaynakları – Kadro Metre",
  "Hangi ÖSYM tablolarının kullanıldığı, verilerin nasıl denetlendiği ve önceki dönem puanının nasıl eşleştirildiği.", "/hakkinda/");
export default function Sayfa() {
  return <article className="yazi"><h1>Hakkında</h1>
    <p className="etiket -mt-2">KPSS-2026/2 tercih · 2026/1 sonuç tabloları</p>
    <p>Kadro Metre, yüz kırkı aşkın sayfalık kılavuz tablolarını tek ekranda süzülebilir hâle getirmek için hazırlandı. Kadroları il, kurum, unvan, istihdam şekli ve nitelik koduna göre daraltabilir, 30 sıralık bir taslak oluşturabilirsiniz. Ücretsizdir, üyelik istemez.</p>
    <h2>Kullanılan resmî tablolar</h2>
    <table className="mb-4 w-full border border-cizgi text-sm">
      <thead className="bg-lacivert-acik text-left"><tr><th className="p-2">Dönem</th><th className="p-2">İçerik</th></tr></thead>
      <tbody className="divide-y divide-cizgi">
        <tr><td className="p-2 font-mono">2026/2</td><td className="p-2">Tercih kılavuzu Tablo-1, 2, 3; lisans, ön lisans ve ortaöğretim nitelik kodları; özel koşullar nitelik kodları listesi (başvurma özel şartlarının tam metni dâhil değildir)</td></tr>
        <tr><td className="p-2 font-mono">2026/1</td><td className="p-2">Aynı kılavuz tabloları, yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar; tercih kılavuzunun Genel Bilgiler ve Başvurma Özel Şartları bölümü (SSS yanıtlarının kaynağı)</td></tr>
      </tbody></table>
    <p>Belgelerin asıllarına <a href="https://www.osym.gov.tr">osym.gov.tr</a> üzerindeki KPSS tercih ve sonuç duyurularından ulaşabilirsiniz. Ayrıntılı dosya listesi kaynak kodundaki DATA_SOURCES.md dosyasındadır.</p>
    <h2>Denetim</h2>
    <ul><li>Kılavuzdaki kadro sayıları puan tablosundaki kontenjanlarla satır satır karşılaştırılır; tek bir uyumsuzlukta veri yayımlanmaz.</li>
      <li>Puan tablosundaki kadro adı, kılavuzdaki unvanı ve ili içermek zorundadır.</li>
      <li>Kullanılan her nitelik kodunun o dönemin listesinde açıklaması bulunmalıdır. Aynı kod dönemden döneme farklı anlam taşıyabildiği için açıklamalar dönem bazında saklanır.</li>
      <li>Puanların 50–100 aralığında olması, yerleşen sayısının kadro sayısını aşmaması ve Türkçe karakterlerin bozulmaması kontrol edilir.</li></ul>
    <h2>Önceki dönem puanı nasıl gösteriliyor?</h2>
    <p>Kadro kodları her dönem yeniden verildiği için açık dönemdeki bir kadronun geçmiş puanı doğrudan bilinmez. Aynı kurum, aynı unvan ve aynı ildeki 2026/1 kadrolarını bulup bunların en düşük yerleştirme puanını gösteriyoruz. Böyle bir eşleşme yoksa puan alanı boş kalır; tahmin üretmiyoruz.</p></article>;
}
