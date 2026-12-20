import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS tercih rehberi: sık sorulan sorular – KPSS Kadro & Tercih Rehberi",
  "KPSS'de kaç kadro tercih edilir, P3, P93 ve P94 ne demek, nitelik kodları nasıl okunur, yerleştirme nasıl yapılır? Kılavuza dayalı kısa yanıtlar.", "/sss/");

const SORULAR: [string, string][] = [
  ["KPSS'de en fazla kaç kadro tercih edebilirim?", "Tercih kılavuzuna göre en fazla 30 kadro veya pozisyonu istek sıranıza göre yazabilirsiniz. Otuzunu da doldurmak zorunlu değildir. Nitelik koşullarını karşılamadığınız kadroları listeye almayın."],
  ["P3, P93 ve P94 puanları neyi ifade ediyor?", "Yerleştirmede lisans mezunları için KPSSP3, ön lisans mezunları için KPSSP93, ortaöğretim mezunları için KPSSP94 puanı kullanılır. Sitenin üstündeki düzey seçimi bu üç tabloya karşılık gelir: Tablo-3 lisans, Tablo-2 ön lisans, Tablo-1 ortaöğretim."],
  ["Nitelik kodu nedir, nasıl okunur?", "Her kadronun yanında dört haneli kodlar bulunur. Bu kodlar mezun olunması gereken bölümü, istenen sertifika, ehliyet veya kuruma özel şartları gösterir. Bir kadroda birden fazla bölüm kodu varsa bunlardan birini karşılamanız yeterlidir. Kod rozetine dokunduğunuzda kılavuzdaki açıklamayı görürsünüz."],
  ["Yerleştirme nasıl yapılıyor?", "ÖSYM adayları puanlarına ve tercih sıralarına göre yerleştirir. Daha yüksek puanlı adaylar yerleştiği için birinci tercihinize yerleşemezseniz ikinci tercihiniz denenir ve bu sırayla devam eder. Bu nedenle en çok istediğiniz kadroyu en üste yazmalısınız."],
  ["Açık dönem kadrolarında neden puan görünmüyor?", "KPSS-2026/2 yerleştirme puanları tercih süresi bittikten sonra açıklanır. Fikir vermesi için aynı kurum, unvan ve ildeki KPSS-2026/1 kadrolarının en düşük yerleştirme puanını gösteriyoruz. Kontenjan, aranan nitelikler ve aday sayısı değiştiği için bu puan bir garanti değildir."],
  ["“Puanıma uygun” süzgeci nasıl çalışıyor?", "Girdiğiniz puanı, kadronun önceki dönem karşılığındaki en düşük yerleştirme puanıyla karşılaştırır. Puanınız bu değere eşit ya da yüksekse kadro listede kalır. Önceki dönemde karşılığı bulunmayan kadrolar bu süzgeçle elenir; hepsini görmek için “Tümünü göster” düğmesini kullanın."],
  ["Bir kadroya yerleşirsem aynı puanla yeniden tercih yapabilir miyim?", "Genel Yönetmelik gereği merkezî yerleştirmeyle B grubundaki bir kadroya yerleşen adaylar, yerleştirmelerine esas alınan puanla sonraki alımlara başvuramaz. Bu kural atamanın yapılıp yapılmamasına bakmaksızın uygulanır; bu yüzden gitmeyeceğiniz kadroyu tercih etmeyin."],
  ["Nitelikleri karşılamadan yerleşirsem ne olur?", "Öğrenim bilginiz kadronun aradığı bölümle uyuşmuyorsa sistem tercihi kaydetmez. Diğer şartlar için ise sorumluluk adaydadır: yerleştirildiği hâlde aranan niteliklere sahip olmayan veya belgelerini süresinde teslim etmeyen adayların ataması yapılmaz."],
  ["Eğitim bilgilerim sistemde yanlış görünüyor, ne yapmalıyım?", "Ortaöğretim bilgileri MEB e-Okul'dan, yükseköğretim bilgileri YÖKSİS'ten gelir. Okulunuzun ilgili birimine düzeltme yaptırdıktan sonra bilgilerinizi ÖSYM Aday İşlemleri Sistemi'nden güncelleyip tercih yapabilirsiniz."],
  ["Yaş sınırı var mı?", "KPSS-2026/1 kılavuzuna göre tercih işlemlerinin ilk günü 65 yaşını doldurmuş olanlar tercih yapamaz. Bazı kadrolarda daha düşük yaş sınırı kuruma özel şartlarda yazılıdır; örneğin aynı kılavuzda SGK icra memuru kadrosu için 30 yaş şartı vardı. Kadronun 7 ile başlayan özel şart kodunu mutlaka okuyun."],
];

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <article className="yazi">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1>KPSS tercih rehberi</h1>
      <p>Yanıtlar ÖSYM&apos;nin KPSS-2026/1 tercih kılavuzuna dayanır. Her dönemin kılavuzu ayrı yayımlanır; tercih yapmadan önce güncel kılavuzun “Genel Bilgiler” ve “Başvurma Özel Şartları” bölümlerini okuyun.</p>
      {SORULAR.map(([q, a], i) => <section key={q}><h2><span className="mr-2 font-mono text-soluk">{String(i + 1).padStart(2, "0")}</span>{q}</h2><p>{a}</p></section>)}
    </article>
  );
}
