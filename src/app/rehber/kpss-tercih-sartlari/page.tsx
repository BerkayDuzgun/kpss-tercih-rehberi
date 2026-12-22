import Link from "next/link";
import { Dis, K, KILAVUZ, Kaynak, KilavuzYazisi, type Soru } from "@/components/KilavuzYazisi";
import { pageMeta } from "@/lib/site";

const YOL = "/rehber/kpss-tercih-sartlari/";
export const metadata = pageMeta("KPSS tercih şartları: kimler tercih yapabilir? – Kadro Yolu",
  "KPSS tercihi için genel şartlar, hangi sınav puanı, yaş, askerlik, belge tarihleri ve atama yeri: ÖSYM KPSS-2026/1 kılavuzundan, sayfa numarasıyla.", YOL);

const SORULAR: Soru[] = [
  {
    id: "sinav", soru: "Tercih yapabilmek için hangi sınava girmiş olmak gerekir?",
    yanit: "KPSS-2026/1 kılavuzuna göre tercih yapabilmek için 2024-KPSS Lisans, 2024-KPSS Ön Lisans ve 2024-KPSS Ortaöğretim sınavlarından birine girmiş ve bunların en az birinden ilgili KPSS puanını almış olmak gerekiyordu. KPSS-2024/2, 2025/1 veya 2025/2 yerleştirmelerinde KPSS puanıyla bir kadroya yerleşenler, atamaları yapılsın ya da yapılmasın, 2024-KPSS puanlarıyla bu yerleştirme için tercih yapamadı.",
    govde: <>
      <p>Bu sınavlar 14 Temmuz 2024, 1 Eylül 2024 ve 15 Eylül 2024 tarihlerinde yapılmıştı (madde 1.3). Yerleştirmede ortaöğretim mezunları için KPSSP94, ön lisans mezunları için KPSSP93, lisans mezunları için KPSSP3 kullanılır (madde 1.4). Merkezi yerleştirmeyle B grubundaki bir kadro veya pozisyona yerleşen adaylar, yerleştirmelerine esas alınan puanla sonraki alımlara başvuramaz (madde 1.5). KPSS-2026/2 için geçerli sınav ve puanları o dönemin kılavuzundan kontrol edin.</p>
      <p>Kılavuz ayrıca tercihlerin geçerli olabilmesi için, tercihlerin ÖSYM&apos;ye internetle gönderildiği gün itibarıyla sınava girilen öğrenim düzeyindeki bir okuldan veya programdan mezun olunmasını zorunlu tutar; o gün mezun durumda olmayanların yerleştirilseler bile atamaları yapılmaz (Bölüm 2).</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, kapak “Adayların Dikkatine” madde 3; s. 1, madde 1.3, 1.4, 1.5 ve Bölüm 2.</Kaynak>
    </>,
  },
  {
    id: "genel-sartlar", soru: "Başvurma genel şartları nelerdir?",
    yanit: "Kılavuz yedi genel şart sayar (a–f bentleri): Türk vatandaşı olmak, 18 yaşını tamamlamış olmak, kamu haklarından mahrum bulunmamak, adli sicil şartı, askerlik şartı, sağlık şartı ve tercih edilen kadro veya pozisyon için aranan diğer başvuru şartlarını taşımak. Adli sicil ve sağlık şartları memur ve sözleşmeli personel ile KİT sözleşmeli personel için ayrı yazılmıştır.",
    govde: <>
      <ul>
        <li><b>a) Türk vatandaşı olmak.</b> Mavi Kart sahibi olup Mavi Kartlılar Kütüğüne kayıtlı adaylar bu kılavuzdaki kadro ve pozisyonlara başvuramaz. Kılavuzun tercih bölümüne göre ÖSYM Aday İşlemleri Sisteminde uyruğu “T.C.” (Bulgaristan&apos;dan göç dâhil), “KKTC” veya “2527 Sayılı Kanun Kapsamında Bulunanlar” olarak kayıtlı adaylar tercih yapabilir; “Yabancı Uyruklular” veya “Mavi Kartlı” olarak kayıtlı adaylar yapamaz (s. 3).</li>
        <li><b>b) 18 yaşını tamamlamış olmak.</b> Bir meslek veya sanat okulunu bitirenler en az 15 yaşını doldurmuş olmak ve kazai rüşt kararı almak şartıyla atanabilir; bu kararın tercih işlemlerinin son günü itibarıyla alınmış olması gerekir.</li>
        <li><b>c) Kamu haklarından mahrum bulunmamak.</b></li>
        <li><b>ç) Adli sicil.</b> Memur ve sözleşmeli personel için kasten işlenen bir suçtan dolayı bir yıl veya daha fazla süreyle hapis cezasına ya da affa uğramış olsa bile kılavuzda sayılan suçlardan mahkûm olmamak. Bent, KİT sözleşmeli personel için ayrı yazılmıştır; ayrıntısı <Link href="/rehber/memur-sozlesmeli-personel-farki/#genel-sart" prefetch={false}>istihdam şekilleri yazısındadır</Link>.</li>
        <li><b>d) Askerlik.</b> 657 sayılı Devlet Memurları Kanununun 48 inci maddesinin altıncı fıkrasındaki askerlik şartını taşımak (aşağıya bakın).</li>
        <li><b>e) Sağlık.</b> Memur ve sözleşmeli personel için görevini devamlı yapmasına engel olabilecek akıl hastalığı bulunmamak; KİT sözleşmeli personel için görevini yapmaya engel olabilecek akıl hastalığı veya bedensel engel ile engelli olmamak. Karar, resmî sağlık kurulu raporları incelenerek ilgili kurumlarca verilir.</li>
        <li><b>f)</b> Tercih edilecek kadro veya pozisyon için aranan diğer başvuru şartlarını taşımak.</li>
      </ul>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 5–6, Başvurma Genel Şartları; s. 3, uyruk.</Kaynak>
    </>,
  },
  {
    id: "yas", soru: "Üst yaş sınırı var mı?",
    yanit: "KPSS-2026/1 kılavuzuna göre tercih işlemlerinin ilk günü itibarıyla 65 yaşını doldurmuş olanlar o yerleştirme için tercih yapamadı. Bazı kadrolarda daha düşük yaş sınırı, başvurma özel şartlarında ayrıca yazılıdır.",
    govde: <>
      <p>2026/1 için bu, 8 Temmuz 1961 ve öncesinde doğanlar demekti (madde 4.6). Kadroya özel yaş şartları “Bakınız: Başvurma Özel Şartları” diye başlayan kodların açıklamasındadır; ayrıntı için <Link href="/sss/" prefetch={false}>sık sorulan sorulardaki yaş sınırı yanıtına</Link> bakın.</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 4, madde 4.6; kadroya özel yaş şartı örnekleri: s. 9, Başvurma Özel Şartları 2.10 ve s. 11, 2.16.</Kaynak>
    </>,
  },
  {
    id: "askerlik", soru: "Askerlik durumu tercih yapmaya engel mi?",
    yanit: "Kılavuza göre askerde bulunan adaylar da tercih yapabilir. Ancak yoklama kaçağı veya bakaya durumunda bulunan adayların tercihte bulunmaması gerekir.",
    govde: <>
      <p>Şart, 657 sayılı Devlet Memurları Kanununun 48 inci maddesinin altıncı fıkrasında belirtilen askerlik şartıdır (Başvurma Genel Şartları, d bendi).</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 6.</Kaynak>
    </>,
  },
  {
    id: "belge-tarihi", soru: "Diploma ve belgelere hangi tarihte sahip olmak gerekir?",
    yanit: "Diploma veya geçici mezuniyet belgesine tercihlerin ÖSYM'ye internetle gönderildiği gün itibarıyla; özel güvenlik görevlisi kimlik kartı, sürücü belgesi, sertifika gibi kadroya özgü diğer belgelere ise tercih işlemlerinin son günü itibarıyla sahip olmak gerekir.",
    govde: <>
      <p>Kılavuz ayrıca adayların önce kadronun öğrenim koşuluna, buna ek olarak diğer özel niteliklerin tümüne sahip olmasını ister (Diğer Hususlar 3.2). Yerleştirmede ÖSYM kayıtlarındaki bilgiler esas alınır; gerçeğe uymayan bilgi tespit edilirse yerleşen adayın ataması yapılmaz (madde 4.4).</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 12, Diğer Hususlar 3.1 ve 3.2; s. 4, madde 4.4.</Kaynak>
    </>,
  },
  {
    id: "atama-yeri", soru: "Yerleşirsem hangi ilçeye atanırım?",
    yanit: "Kılavuza göre ilçe düzeyinde gösterilen kadrolara yerleşenler bu ilçelerde, il düzeyinde gösterilen kadrolara atanma hakkı elde edenler kurumun ihtiyacına göre o ilin ilçelerine, bölge düzeyinde teşkilatlanan kuruluşlarda ise o bölgedeki il ve ilçelere atanabilir. Bazı kurumların görev yeriyle ilgili ek hükümleri başvurma özel şartlarında yazılıdır.",
    govde: <>
      <p>Yerleşen adaylar başka bir sınav veya mülakat yapılmadan kurumlarca atanır; ancak atama için öngörülen niteliklere sahip olmayan ya da gerekli belgeleri süresi içinde teslim etmeyenlerin ataması yapılmaz. Hangi belgelerin ne zamana kadar nereye teslim edileceği yerleşilen kurumdan öğrenilir (Bölüm 5 ve 6). Bazı kadrolarda atama ek koşullara bağlıdır; örneğin koruma ve güvenlik görevlisi kadrolarında güvenlik soruşturması ya da arşiv araştırması olumlu sonuçlandıktan sonra atama yapılır (Başvurma Özel Şartları 2.12).</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 13, Diğer Hususlar 3.14; s. 4, Bölüm 5 ve 6; s. 10, Başvurma Özel Şartları 2.12.</Kaynak>
    </>,
  },
];

export default function Sayfa() {
  return <KilavuzYazisi yol={[["/", "Kadro ara"], ["/tercih-rehberi/", "Tercih rehberi"], [YOL, "Tercih şartları"]]}
    baslik="KPSS tercih şartları: kimler tercih yapabilir?" etiket={`${SORULAR.length} soru · ${K} · sayfa numarasıyla`} sorular={SORULAR}
    giris={<p>Bu yazı, KPSS ile kamu kadrolarına tercih yapabilmek için kılavuzda aranan genel şartları ve tarihleri özetler. Kadroya özgü öğrenim ve belge şartları için <Link href="/tercih-rehberi/#nitelik-kodu" prefetch={false}>nitelik kodlarının nasıl okunduğuna</Link> bakın. KPSS-2026/2 kılavuzunun genel bölümü arşivimizde olmadığından hükümler <Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>&apos;ndan alınmıştır; tarih ve sınav adları o döneme aittir.</p>} />;
}
