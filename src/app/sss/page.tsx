import { Fragment } from "react";
import { AdSlot } from "@/components/AdSlot";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS tercihi: sık sorulan sorular – Kadro Yolu",
  "KPSS'de kaç kadro tercih edilir, P3, P93 ve P94 ne demek, nitelik kodları nasıl okunur, yerleştirme nasıl yapılır? Kılavuza dayalı kısa yanıtlar.", "/sss/");

const SORULAR: [string, string][] = [
  ["KPSS'de en fazla kaç kadro tercih edebilirim?", "KPSS-2026/1 kılavuzuna göre (madde 3.4) en fazla 30 kadro veya pozisyonu istek sıranıza göre yazabilirsiniz. Otuzunu da doldurmak zorunlu değildir. Nitelik koşullarını karşılamadığınız kadroları listeye almayın."],
  ["P3, P93 ve P94 puanları neyi ifade ediyor?", "KPSS-2026/1 kılavuzuna göre (madde 1.4) yerleştirmede ortaöğretim mezunları için KPSSP94, ön lisans mezunları için KPSSP93, lisans mezunları için KPSSP3 puanı kullanılır. Sitenin üstündeki düzey seçimi bu üç tabloya karşılık gelir: Tablo-3 lisans, Tablo-2 ön lisans, Tablo-1 ortaöğretim."],
  ["Nitelik kodu nedir, nasıl okunur?", "Her kadronun yanında dört haneli kodlar bulunur. Bu kodlar mezun olunması gereken bölümü, istenen sertifika, sürücü belgesi veya başvurma özel şartlarını gösterir. KPSS-2026/1 kılavuzuna göre bir kadro için birden fazla bölüm koşulu varsa bunlardan birini karşılamanız yeterlidir. Kod rozetine dokunduğunuzda kılavuzdaki açıklamayı görürsünüz."],
  ["Yerleştirme nasıl yapılıyor?", "KPSS-2026/1 kılavuzuna göre (madde 4.5) adaylar puanlarına ve tercih sıralarına göre yerleştirilir. Daha yüksek puanlı adaylar yerleştiği için birinci tercihine yerleşemeyen aday ikinci tercihine, ikinci tercihine yerleşemeyen aday üçüncü tercihine yerleştirilmeye çalışılır. Son tercihinize de daha yüksek puanlı bir aday yerleşirse hiçbir kadroya yerleşemezsiniz. Bu nedenle en çok istediğiniz kadroyu en üste yazın."],
  ["Açık dönem kadrolarında neden puan görünmüyor?", "KPSS-2026/2 yerleştirme puanları tercih süresi bittikten sonra açıklanır. Fikir vermesi için KPSS-2026/1'de aynı kurum, unvan, il ve bölüm kodlarıyla (varsa aynı ilçede) açılan kadroların en düşük yerleştirme puanını gösteriyoruz. Bölüm kodları değiştiyse ya da kodun açıklaması iki dönemde farklıysa yalnızca kurum, unvan ve ile göre bulunan puan “≈” işaretiyle, yaklaşık olarak gösterilir. Kontenjan, aranan nitelikler ve aday sayısı değiştiği için bu puan bir garanti değildir."],
  ["“Puanıma uygun” süzgeci nasıl çalışıyor?", "Girdiğiniz puanı, kadronun önceki dönem karşılığındaki en düşük yerleştirme puanıyla karşılaştırır. Puanınız bu değere eşit ya da yüksekse kadro listede kalır. Bu değer bir baraj değil, o dönem yerleşen adayların en düşük puanıdır. Önceki dönemde karşılığı veya yerleşeni bulunmayan kadrolar karşılaştırılamadığı için elenmez, listenin sonunda gösterilir; sonuç sayısının yanında kaç kadroda tabanın üstünde olduğunuz ve kaç kadronun geçen dönem puanı olmadığı ayrı yazılır. Süzgeci kapatmak için “Puanıma uygun” düğmesine yeniden dokunun."],
  ["Bir kadroya yerleşirsem aynı puanla yeniden tercih yapabilir miyim?", "KPSS-2026/1 kılavuzuna göre (madde 1.5) Genel Yönetmelik çerçevesinde merkezî yerleştirmeyle B grubundaki bir kadro veya pozisyona yerleşen adaylar, yerleştirmelerine esas alınan puanla sonraki alımlara başvuramaz. Kılavuzun giriş uyarısına göre bu kural atamanın yapılıp yapılmamasına bakmaksızın uygulanır; bu yüzden gitmeyeceğiniz kadroyu tercih etmeyin."],
  ["Nitelikleri karşılamadan yerleşirsem ne olur?", "KPSS-2026/1 kılavuzuna göre yerleştirildiği hâlde atama için öngörülen niteliklere sahip olmayan veya gerekli belgeleri süresi içinde teslim etmeyen adayların ataması yapılmaz. Şartları karşılayıp karşılamadığınızı tercih yapmadan önce kontrol etmek sizin sorumluluğunuzdadır."],
  ["Eğitim bilgilerim sistemde yanlış görünüyor, ne yapmalıyım?", "KPSS-2026/1 kılavuzuna göre (madde 3.7) eğitim bilgileri ortaöğretimde MEB e-Okul'dan, yükseköğretimde YÖKSİS'ten veya ÖSYM arşivinden gelir; bilgilerinizi ÖSYM Aday İşlemleri Sistemi'nden kontrol edebilirsiniz. Eksik veya hatalı bilgi varsa tercih süresi içinde okulunuza başvurarak düzeltilmesini sağlamanız gerekir."],
  ["Yaş sınırı var mı?", "KPSS-2026/1 kılavuzuna göre (madde 4.6) tercih işlemlerinin ilk günü itibarıyla 65 yaşını doldurmuş olanlar tercih yapamaz. Bazı kadrolarda daha düşük yaş sınırı başvurma özel şartlarında yazılıdır; örneğin aynı kılavuzda SGK İcra Memuru kadrosu (7315 kodu) için başvuru tarihi itibarıyla 30 yaşını bitirmemiş olma şartı vardı. Açıklaması “Bakınız: Başvurma Özel Şartları” diye başlayan kodları kılavuzun ilgili bölümüyle birlikte okuyun."],
  ["Kadro Yolu'nu telefonuma uygulama gibi ekleyebilir miyim?", "Evet. iPhone ve iPad'de siteyi Safari'de açın, Paylaş düğmesine dokunun ve “Ana Ekrana Ekle”yi seçin. Android'de Chrome menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seçin. Tercih taslağınız ve kadro verisi bir kez yüklendikten sonra bağlantı yokken de açılır."],
];

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <article className="yazi">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1>Sık sorulan sorular</h1>
      <p className="etiket -mt-2">KPSS-2026/1 kılavuzu · {SORULAR.length} soru</p>
      <p>Bu yanıtlar ÖSYM&apos;nin KPSS-2026/1 tercih kılavuzunun (Genel Bilgiler ve Başvurma Özel Şartları) özetidir; madde numaraları o kılavuza aittir. Son soru sitenin kullanımıyla ilgilidir. Resmî metin değildir ve sitemiz ÖSYM&apos;nin resmî sitesi değildir. KPSS-2026/2 kılavuzunun genel hükümleri bu sitede yer almaz; her dönemin kılavuzu ayrı yayımlandığı için tercih yapmadan önce güncel kılavuzu okuyun.</p>
      {SORULAR.map(([q, a], i) => <Fragment key={q}><section><h2><span className="mr-2 font-mono text-soluk">{String(i + 1).padStart(2, "0")}</span>{q}</h2><p>{a}</p></section>
        {(i === 3 || i === 7) && <AdSlot yer="icerik" />}</Fragment>)}
    </article>
  );
}
