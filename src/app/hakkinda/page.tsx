import { ACIK, ACIK_AD, ACIK_BELGELER, ACIK_K, GECMIS, GECMIS_K, KILAVUZ, KILAVUZ_AD, SONUC_AD, SONUC_BELGELER, SONUC_K } from "@/lib/donem";
import { JsonLd } from "@/components/Acilis";
import { VERI_TARIHI } from "@/lib/acilis";
import Link from "next/link";
import { veriTarihiMetni } from "@/components/VeriKunyesi";
import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Hakkında ve veri kaynakları – Kadro Yolu",
  "Hangi ÖSYM tablolarının kullanıldığı, verilerin nasıl denetlendiği ve önceki dönem puanının nasıl eşleştirildiği.", "/hakkinda/");
const kurulus = { "@id": `${SITE.url}/#kurulus` };
const belge = (name: string, url: string) => ({ "@type": "CreativeWork", name, url, publisher: { "@type": "Organization", name: "ÖSYM", url: "https://www.osym.gov.tr/" } });
const ld = { "@context": "https://schema.org", "@type": "Dataset", name: `KPSS ${ACIK_K}, ${SONUC_K} ve ${GECMIS_K} kadro ve yerleştirme puanı verisi`,
  description: "ÖSYM KPSS tercih kılavuzu kadro tabloları, nitelik kodları ve yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanların JSON biçimine çevrilmiş hâli.",
  url: `${SITE.url}/hakkinda/`, inLanguage: "tr", isAccessibleForFree: true, dateModified: VERI_TARIHI,
  creator: { "@type": "Organization", "@id": kurulus["@id"], name: SITE.name, url: `${SITE.url}/` }, publisher: kurulus,
  // Dönemler yarıyıl; ISO 8601 aralık olarak yıllar (ör. 2025/2026)
  temporalCoverage: `${GECMIS.slice(0, 4)}/${ACIK.slice(0, 4)}`,
  // Kaynak belgeler: yalnızca adresi bilinen ÖSYM belgeleri; lisans alanı yok (ÖSYM belgelerinin kullanım koşulu sitede belirtilmiyor)
  isBasedOn: [belge(`${ACIK_AD} Tablo-3 (lisans)`, ACIK_BELGELER.tablo.lisans), belge(`${ACIK_AD} Tablo-2 (ön lisans)`, ACIK_BELGELER.tablo.onlisans),
    belge(`${ACIK_AD} Tablo-1 (ortaöğretim)`, ACIK_BELGELER.tablo.ortaogretim), belge(`${SONUC_AD} yerleştirme en küçük ve en büyük puanlar (lisans)`, SONUC_BELGELER.puanLisans),
    belge(KILAVUZ_AD, KILAVUZ)],
  // Seyir (GECMIS) puanları onceki_*.json dosyalarındadır: adı geçen üç dönemin hepsi indirilebilir olsun
  distribution: ["lisans", "onlisans", "ortaogretim", "onceki_lisans", "onceki_onlisans", "onceki_ortaogretim", "nitelik_kodlari"].map((x) => ({ "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE.url}/data/${x}.json` })) };
export default function Sayfa() {
  return <article className="yazi"><JsonLd veri={ld} /><h1>Hakkında</h1>
    <p className="etiket -mt-2">{ACIK_AD} tercih · {SONUC_K} ve {GECMIS_K} sonuç tabloları</p>
    <p>Kadro Yolu, yüz kırkı aşkın sayfalık kılavuz tablolarını tek ekranda süzülebilir hâle getirmek için hazırlandı. Kadroları il, kurum, unvan, istihdam şekli ve nitelik koduna göre daraltabilir, 30 sıralık bir taslak oluşturabilirsiniz. Ücretsizdir, üyelik istemez.</p>
    <h2>Kullanılan resmî tablolar</h2>
    <table className="mb-4 w-full border border-cizgi text-sm">
      <thead className="bg-lacivert-acik text-left"><tr><th className="p-2">Dönem</th><th className="p-2">İçerik</th></tr></thead>
      <tbody className="divide-y divide-cizgi">
        <tr><td className="p-2 font-mono">{ACIK_K}</td><td className="p-2">Tercih kılavuzu Tablo-1, 2, 3; lisans, ön lisans ve ortaöğretim nitelik kodları; özel koşullar nitelik kodları listesi (başvurma özel şartlarının tam metni dâhil değildir)</td></tr>
        <tr><td className="p-2 font-mono">{SONUC_K}</td><td className="p-2">Aynı kılavuz tabloları, yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar; tercih kılavuzunun Genel Bilgiler ve Başvurma Özel Şartları bölümü (SSS yanıtlarının kaynağı)</td></tr>
        <tr><td className="p-2 font-mono">{GECMIS_K}</td><td className="p-2">Yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar ile aynı dönemin kadro tabloları ve nitelik kodları (lisans, ön lisans, ortaöğretim). Bu puanlar yalnızca seyir karşılaştırmasında kullanılır.</td></tr>
      </tbody></table>
    <p>Belgelerin asıllarına <a href="https://www.osym.gov.tr">osym.gov.tr</a> üzerindeki KPSS tercih ve sonuç duyurularından ulaşabilirsiniz. Ayrıntılı dosya listesi kaynak kodundaki DATA_SOURCES.md dosyasındadır.</p>
    <h2>Kimin için, ne sıklıkla güncellenir?</h2>
    <p>Site, KPSS puanıyla B grubu kadrolara tercih yapacak lisans, ön lisans ve ortaöğretim mezunları için hazırlandı. Veriler ÖSYM yeni bir tercih kılavuzu veya yerleştirme sonucu yayımladığında güncellenir; son veri güncellemesi {veriTarihiMetni()} tarihlidir.</p>
    <h2>Bağımsızlık ve düzeltmeler</h2>
    <p>{SITE.name} ÖSYM&apos;nin veya kadro ilan eden kurumların sitesi değildir ve bu kurumlarla resmî bir bağı yoktur. Bir hata gördüğünüzde <Link href="/iletisim/">iletişim sayfasındaki</Link> yolla bildirebilirsiniz; bildirimi resmî belgeyle karşılaştırır, doğrularsak veriyi düzeltip sayfaları yeniden yayımlarız. Verinin nasıl denetlendiği aşağıda anlatılır.</p>
    <h2>Denetim</h2>
    <ul><li>Kılavuzdaki kadro sayıları puan tablosundaki kontenjanlarla satır satır karşılaştırılır; tek bir uyumsuzlukta veri yayımlanmaz.</li>
      <li>Puan tablosundaki kadro adı, kılavuzdaki unvanı ve ili içermek zorundadır.</li>
      <li>Kullanılan her nitelik kodunun o dönemin listesinde açıklaması bulunmalıdır. Aynı kod dönemden döneme farklı anlam taşıyabildiği için açıklamalar dönem bazında saklanır.</li>
      <li>Puanların 50–100 aralığında olması, yerleşen sayısının kadro sayısını aşmaması ve Türkçe karakterlerin bozulmaması kontrol edilir.</li></ul>
    <h2>Önceki dönem puanı nasıl gösteriliyor?</h2>
    <p>Kadro kodları her dönem yeniden verildiği için açık dönemdeki bir kadronun geçmiş puanı doğrudan bilinmez. {SONUC_K} sonuçlarında önce aynı kurum, unvan, il, ilçe ve bölüm kodlu kadroyu, sonra aynı kurum, unvan, il ve bölüm kodlu kadroyu arıyoruz. Bölüm kodları farklıysa ya da kodun açıklaması iki dönemde değiştiyse yalnızca kurum, unvan ve ile göre bulunan puanı “≈” ile, yaklaşık olarak gösteriyoruz.</p>
    <p>Seyir satırında {GECMIS_K} puanı da yer alır. {GECMIS_K} karşılığı {SONUC_K} ile aynı sırayla aranır: önce aynı kurum, unvan, il, ilçe ve aynı anlamlı bölüm kodları; sonra ilçe gözetmeden aynı bölüm kodları; bulunamazsa yalnızca kurum, unvan ve il (“≈” ile işaretli). Hiçbir eşleşme yoksa alan boş kalır; tahmin üretmiyoruz.</p></article>;
}
