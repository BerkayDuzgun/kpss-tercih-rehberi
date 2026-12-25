import { ACIK_AD, KILAVUZ_DONEM_AD, SONUC_AD } from "@/lib/donem";
import { DonemUyarisi } from "@/components/DonemUyarisi";
import { Fragment } from "react";
import { AdSlot } from "@/components/AdSlot";
import Link from "next/link";
import { pageMeta } from "@/lib/site";
import { gunYaz } from "@/lib/takvim";
import { TAKVIM } from "@/lib/takvimVeri";
export const metadata = pageMeta("KPSS tercihi: sık sorulan sorular – Kadro Yolu",
  "KPSS'de kaç kadro tercih edilir, P3, P93 ve P94 ne demek, nitelik kodları nasıl okunur, yerleştirme nasıl yapılır? Kılavuza dayalı kısa yanıtlar.", "/sss/");

const [GYGK, ALAN1, ALAN2] = TAKVIM.oturumlar as [typeof TAKVIM.oturumlar[number], typeof TAKVIM.oturumlar[number], typeof TAKVIM.oturumlar[number]];
const g = (s: string) => gunYaz(s, false);
const TAKVIM_SORU = "2027 KPSS ne zaman yapılacak?";

const SORULAR: [string, string][] = [
  ["KPSS'de en fazla kaç kadro tercih edebilirim?", `${KILAVUZ_DONEM_AD} kılavuzuna göre (madde 3.4) kadro ve pozisyonları “30’u geçmemek üzere” istek sıranıza göre yazarsınız; yani otuzunu da doldurmak zorunlu değildir. Kılavuz, koşullarını taşımadığınız kadroları tercih etmemenizi ister (kapaktaki “Adayların Dikkatine” uyarısı, 1. madde).`],
  ["P3, P93 ve P94 puanları neyi ifade ediyor?", `${KILAVUZ_DONEM_AD} kılavuzuna göre (madde 1.4) yerleştirmede ortaöğretim mezunları için KPSSP94, ön lisans mezunları için KPSSP93, lisans mezunları için KPSSP3 puanı kullanılır. Kadrolar da düzeye göre üç tabloda yer alır: Tablo-1 ortaöğretim, Tablo-2 ön lisans, Tablo-3 lisans (madde 3.2). Sitenin üstündeki düzey seçimi bu üç tabloya karşılık gelir.`],
  ["Nitelik kodu nedir, nasıl okunur?", `Her kadronun yanında dört haneli kodlar bulunur. Bu kodlar mezun olunması gereken bölümü, istenen sertifika, sürücü belgesi veya başvurma özel şartlarını gösterir. ${KILAVUZ_DONEM_AD} kılavuzuna göre bir kadro için birden fazla öğrenim alanı veya program yazılmışsa bunlardan birinden mezun olmanız yeterlidir (Diğer Hususlar 3.3); diğer özel niteliklerin ise tümünü taşımanız gerekir (Diğer Hususlar 3.2). Kadro kartına dokunduğunuzda açılan ayrıntının “Nitelikler” sekmesinde her kodun kılavuzdaki açıklamasını görürsünüz.`],
  ["Yerleştirme nasıl yapılıyor?", `${KILAVUZ_DONEM_AD} kılavuzuna göre (madde 4.5) adaylar puanlarına ve tercih sıralarına göre yerleştirilir. Daha yüksek puanlı adaylar yerleştiği için birinci tercihine yerleşemeyen aday ikinci tercihine, ikinci tercihine yerleşemeyen aday üçüncü tercihine yerleştirilmeye çalışılır. Son tercihinize de daha yüksek puanlı bir aday yerleşirse hiçbir kadroya yerleşemezsiniz. Tercihler bu yüzden istek sıranıza göre yazılır (madde 3.4): en çok istediğiniz kadro en üstte olmalıdır.`],
  ["Açık dönem kadrolarında neden puan görünmüyor?", `${ACIK_AD} yerleştirme puanları tercih süresi bittikten sonra açıklanır. Fikir vermesi için ${SONUC_AD}'de aynı kurum, unvan, il ve bölüm kodlarıyla (varsa aynı ilçede) açılan kadroların en düşük yerleştirme puanını gösteriyoruz. Bölüm kodları değiştiyse ya da kodun açıklaması iki dönemde farklıysa yalnızca kurum, unvan ve ile göre bulunan puan “≈” işaretiyle, yaklaşık olarak gösterilir. Kontenjan, aranan nitelikler ve aday sayısı değiştiği için bu puan bir garanti değildir.`],
  ["“Puanıma uygun” süzgeci nasıl çalışıyor?", "Girdiğiniz puanı, kadronun önceki dönem karşılığındaki en düşük yerleştirme puanıyla karşılaştırır. Puanınız bu değere eşit ya da yüksekse kadro listede kalır. Bu değer, o dönem o kadroya yerleşen adayların en düşük puanıdır. Bizim yorumumuz: bu değer bir baraj değildir. Kılavuza göre de yüksek puan tek başına yerleştirme hakkı vermez (bölüm 7). Önceki dönemde karşılığı veya yerleşeni bulunmayan kadrolar karşılaştırılamadığı için elenmez, listenin sonunda gösterilir; sonuç sayısının yanında kaç kadroda tabanın üstünde olduğunuz ve kaç kadronun geçen dönem puanı olmadığı ayrı yazılır. Süzgeci kapatmak için “Puanıma uygun” düğmesine yeniden dokunun."],
  ["Bir kadroya yerleşirsem aynı puanla yeniden tercih yapabilir miyim?", `${KILAVUZ_DONEM_AD} kılavuzuna göre (madde 1.5) Genel Yönetmelik çerçevesinde merkezî yerleştirmeyle B grubundaki bir kadro veya pozisyona yerleşen adaylar, yerleştirmelerine esas alınan puanla sonraki alımlara başvuramaz. Kılavuzun kapağındaki “Adayların Dikkatine” uyarısına (3. madde) göre KPSS-2024/2, 2025/1 veya 2025/2 yerleştirmesiyle bir kadroya yerleşen adaylar, atamaları yapılsın ya da yapılmasın, 2024-KPSS puanlarıyla ${KILAVUZ_DONEM_AD} için tercih yapamadı. Bizim yorumumuz: yerleştiğinizde o puanı kullanmış olursunuz; gitmeyi düşünmediğiniz kadroyu tercih etmeyin.`],
  ["Nitelikleri karşılamadan yerleşirsem ne olur?", `${KILAVUZ_DONEM_AD} kılavuzuna göre (bölüm 6) yerleştirildiği hâlde atama için öngörülen niteliklere sahip olmayan veya gerekli belgeleri süresi içinde teslim etmeyen adayların ataması yapılmaz; bu adaylar yerleştirmeden doğan tüm haklarını kaybeder (bölüm 7). Kılavuz, tercihlerinizi göndermeden önce hepsinin durumunuza uygun olduğundan emin olmanızı ister (madde 3.3, “Dikkat” kutusu).`],
  ["Eğitim bilgilerim sistemde yanlış görünüyor, ne yapmalıyım?", `${KILAVUZ_DONEM_AD} kılavuzuna göre (madde 3.7) eğitim bilgileri ortaöğretimde MEB e-Okul'dan, yükseköğretimde YÖKSİS'ten veya ÖSYM arşivinden gelir; bilgilerinizi ÖSYM Aday İşlemleri Sistemi'nden kontrol edebilirsiniz. Eksik veya hatalı bilgi varsa tercih süresi içinde okulunuza başvurarak düzeltilmesini sağlamanız gerekir.`],
  ["Yaş sınırı var mı?", `${KILAVUZ_DONEM_AD} kılavuzuna göre (madde 4.6) tercih işlemlerinin ilk günü itibarıyla 65 yaşını doldurmuş olanlar tercih yapamaz. Bazı kadrolarda daha düşük yaş sınırı başvurma özel şartlarında yazılıdır; örneğin aynı kılavuzda SGK İcra Memuru kadrosu (7315 kodu) için başvuru tarihi itibarıyla 30 yaşını bitirmemiş olma şartı vardı (Başvurma Özel Şartları 2.10). Açıklaması “Bakınız: Başvurma Özel Şartları” diye başlayan kodları kılavuzun ilgili bölümüyle birlikte okuyun.`],
  [TAKVIM_SORU, `ÖSYM sınav takvimine göre 2027-KPSS A Grubu başvuruları ${g(GYGK.basvuru[0])} ile ${g(GYGK.basvuru[1])} arasında, geç başvurular ${g(GYGK.gecBasvuru[0])} ile ${g(GYGK.gecBasvuru[1])} arasında alınır. Genel Yetenek-Genel Kültür oturumu ${g(GYGK.sinav)}, Alan Bilgisi oturumları ${g(ALAN1.sinav)} ve ${g(ALAN2.sinav)} tarihlerinde yapılır; sonuç tarihi ${g(GYGK.sonuc)}. Takvimde 2027 için KPSS Lisans (B grubu), Ön Lisans, Ortaöğretim ve EKPSS oturumu yer almıyor.`],
  ["Kadro Yolu'nu telefonuma uygulama gibi ekleyebilir miyim?", "Evet. iPhone ve iPad'de siteyi Safari'de açın, Paylaş düğmesine dokunun ve “Ana Ekrana Ekle”yi seçin. Android'de Chrome menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seçin. Tercih taslağınız ve kadro verisi bir kez yüklendikten sonra bağlantı yokken de açılır."],
];

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <article className="yazi">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1>Sık sorulan sorular</h1>
      <p className="etiket -mt-2">{KILAVUZ_DONEM_AD} kılavuzu · {SORULAR.length} soru</p>
      <DonemUyarisi />
      <p>Bu yanıtlar ÖSYM&apos;nin {KILAVUZ_DONEM_AD} tercih kılavuzunun (Genel Bilgiler ve Başvurma Özel Şartları) özetidir; madde numaraları o kılavuza aittir. Sondan bir önceki soru ÖSYM sınav takvimine, son soru sitenin kullanımına ilişkindir; 5. ve 6. sorular sitenin yöntemini anlatır. Kılavuzda yazmayan, bize ait yorumlar “Bizim yorumumuz” diye ayrılmıştır. Resmî metin değildir ve sitemiz ÖSYM&apos;nin resmî sitesi değildir. {ACIK_AD} kılavuzunun genel hükümleri bu sitede yer almaz; her dönemin kılavuzu ayrı yayımlandığı için tercih yapmadan önce güncel kılavuzu okuyun.</p>
      {SORULAR.map(([q, a], i) => <Fragment key={q}><section><h2><span className="mr-2 font-mono text-soluk">{String(i + 1).padStart(2, "0")}</span>{q}</h2><p>{a}</p>{q === TAKVIM_SORU && <p><Link href="/kpss-2027-takvimi/" prefetch={false}>2027 KPSS takvimi: bütün tarihler ve sıradaki adım</Link></p>}</section>
        {(i === 3 || i === 7) && <AdSlot yer="icerik" />}</Fragment>)}
    </article>
  );
}
