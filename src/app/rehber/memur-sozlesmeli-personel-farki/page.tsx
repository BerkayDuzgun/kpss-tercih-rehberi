import { ACIK_AD, KILAVUZ_DONEM_AD } from "@/lib/donem";
import Link from "next/link";
import { Dis, K, KILAVUZ, Kaynak, KilavuzYazisi, Yorum, type Soru } from "@/components/KilavuzYazisi";
import { istihdamlar, kurumlar } from "@/lib/acilis";
import { slug } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { istihdamKucuk, sayi } from "@/lib/veri";

const YOL = "/rehber/memur-sozlesmeli-personel-farki/";
export const metadata = pageMeta("Memur ve sözleşmeli personel şartları (KPSS) – Kadro Yolu",
  "KPSS kılavuzunda memur, sözleşmeli personel ve KİT sözleşmeli personel için ayrı yazılan şartlar: 4/B, bir yıl ve üç yıl kuralları, sayfa numarasıyla.", YOL);

const SORULAR: Soru[] = [
  {
    id: "uc-sekil", soru: "Kadro tablolarındaki üç istihdam şekli nedir?",
    yanit: "ÖSYM kadro tablolarında her kadronun istihdam şekli Memur, Sözleşmeli Personel veya KİT Sözleşmeli Personel olarak yazılır. Kılavuz genel şartlarda “Memur” kadrolarından, “Sözleşmeli Personel” pozisyonlarından ve kamu iktisadi teşebbüslerine ait “KİT Sözleşmeli Personel” pozisyonlarından söz eder.",
    govde: <>
      <p>Kılavuz başvurma genel şartlarında “Kılavuzda yer alan “Memur” kadrolarını ve “Sözleşmeli Personel” pozisyonlarını tercih edecek adaylar için” ve “Kılavuzda yer alan Kamu İktisadi Teşebbüslerine ait “KİT Sözleşmeli Personel” pozisyonlarını tercih edecek adaylar için” diye ayrı hükümler yazar (Başvurma Genel Şartları, ç ve e bentleri).</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 5–6; istihdam şekli: ÖSYM {ACIK_AD} kadro tabloları (Tablo-1, 2, 3), “istihdam şekli” sütunu.</Kaynak>
    </>,
  },
  {
    id: "dort-b", soru: "Sözleşmeli personel pozisyonları hangi kurallara tabidir?",
    yanit: "Kılavuza göre sözleşmeli personel pozisyonlarına yerleşenlerle ilgili iş ve işlemler 657 sayılı Devlet Memurları Kanununun 4 üncü maddesinin (B) fıkrası ve “Sözleşmeli Personel Çalıştırılmasına İlişkin Esaslar”a göre yürütülür. Bu pozisyonları tercih edenlerin Esasların ek 1 inci maddesindeki şartları da taşıması gerekir.",
    govde: <>
      <p>Esaslar, 6/6/1978 tarihli ve 7/15754 sayılı Bakanlar Kurulu Kararı ile yürürlüğe konulmuştur. Kılavuz ayrıca şunu söyler: başvurma genel ve özel şartları ile Esaslardaki şartlardan herhangi birini taşımayan, yerleştirildiği pozisyonun niteliklerine sahip olmayan ya da istenen belgeleri süresi içinde getirmeyen adayların yerleştirilmeleri yapılmış olsa dahi atamaları yapılmaz.</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 15, “Sözleşmeli Personel” Pozisyonlarını Tercih Edecek Adayların Dikkatine.</Kaynak>
    </>,
  },
  {
    id: "halen-sozlesmeli", soru: "Halen sözleşmeli personel olarak çalışan biri tercih yapabilir mi?",
    yanit: "Esasların ek 1 inci maddesindeki istisnalar dışında, halen sözleşmeli personel olarak çalışanlar ilan edilen aynı unvanlı sözleşmeli personel pozisyonlarına ya da öğrenim durumu bakımından kazanmadıkları bir unvana ait sözleşmeli personel pozisyonlarına yerleşirlerse atamaları yapılmaz. Belirli tarihten sonra sözleşmeli personel ya da KİT pozisyonlarına atananlar için ayrıca üç yıl kuralı vardır.",
    govde: <>
      <p>Kılavuz bir de bekleme süresi hükmüne yer verir: sözleşmesi hizmet sözleşmesi esaslarına aykırı hareket nedeniyle kurumunca feshedilen ya da sözleşme dönemi içinde sözleşmeyi tek taraflı feshedenler, fesih tarihinden itibaren bir yıl geçmedikçe kamu kurum ve kuruluşlarının sözleşmeli personel pozisyonlarında yeniden istihdam edilemez. Bu kişilerin sözleşmeli personel pozisyonlarını tercih edebilmesi için bir yıllık bekleme süresini tamamlamış olması gerekir; aykırı durumu tespit edilenlerin yerleştirilseler dahi atamaları yapılmaz. İstisnalar Esasların ek 1 inci maddesinin dördüncü fıkrasındadır. Üç yıl kuralı için <a href="#kit-uc-yil">sonraki bölüme</a> bakın.</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 15.</Kaynak>
    </>,
  },
  {
    id: "kit-uc-yil", soru: "KİT sözleşmeli personelde üç yıl kuralı nedir?",
    yanit: "Kılavuza göre 1/1/2027'den sonra sözleşmeli personel pozisyonlarına atananlar (11898 sayılı Cumhurbaşkanı Kararı, madde 7/4) ve 1/1/2024'ten sonra merkezi yerleştirme veya kurumsal sınavla kamu iktisadi teşebbüslerine ait pozisyonlarda göreve başlatılanlar, belirtilen istisnalar dışında üç yıl geçmedikçe merkezi yerleştirmeye katılamaz; yerleştirilseler dahi atanamaz ya da göreve başlatılamaz.",
    govde: <>
      <p>Kılavuzun aktardığı hükme göre 1/1/2027 tarihinden sonra sözleşmeli personel pozisyonlarına atananlar, işe başlama tarihinden itibaren üç yıl geçmedikçe, mesleğe özel yarışma sınavıyla yardımcı olarak atanan kadrolar ile bulunulan pozisyondan farklı ve öğrenim durumu itibarıyla kazandıkları unvanlı kadro ve pozisyonlara yapılacak atamalar hariç, halen görev yaptıkları kuruluşlara veya diğer kamu kurum ve kuruluşlarına atanamaz; merkezi yerleştirme işlemlerine başvuramaz, yerleştirilseler dahi atama işlemleri yapılmaz. Hüküm, Kamu İktisadi Teşebbüsleri ve Bağlı Ortaklıklarının 2027 yılına ait Genel Yatırım ve Finansman Programının tespitine dair 17/10/2026 tarihli ve 11898 sayılı Cumhurbaşkanı Kararı&apos;nın 7 nci maddesinin dördüncü fıkrasıdır; karar 20/10/2026 tarihli ve 33406 sayılı Resmî Gazete&apos;de yayımlanmıştır.</p>
      <p>Kılavuz, KİT&apos;lerin 2024, 2025 ve 2026 yıllarına ait Genel Yatırım ve Finansman Programı kararlarında da aynı kısıtlamaya yer verildiğini yazar: 1/1/2024 tarihinden sonra merkezi yerleştirme veya kurumsal sınav sonucuna bağlı olarak kamu iktisadi teşebbüslerine ait pozisyonlarda göreve başlatılanlar, bulundukları pozisyondan farklı ve öğrenim durumu itibarıyla kazandıkları unvanlı kadro ve pozisyonlara yapılacak atamalar hariç, üç yıl geçmedikçe KPSS-2026/2 merkezi yerleştirme işlemlerine katılamaz, katılıp yerleştirilseler dahi göreve başlatılamaz.</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 15–16, Kamu İktisadi Teşebbüslerine Ait “KİT Sözleşmeli Personel” Pozisyonlarını Tercih Edecek Adayların Dikkatine.</Kaynak>
    </>,
  },
  {
    id: "genel-sart", soru: "Genel şartlar istihdam şekline göre değişir mi?",
    yanit: "Evet, iki bentte. Adli sicille ilgili şart (ç bendi) ve sağlıkla ilgili şart (e bendi), memur ve sözleşmeli personel için bir biçimde, KİT sözleşmeli personel için başka bir biçimde yazılmıştır. Diğer genel şartlar üçü için aynıdır.",
    govde: <>
      <ul>
        <li><b>Adli sicil (ç).</b> Memur ve sözleşmeli personel için kılavuz, Türk Ceza Kanununun 53 üncü maddesinde belirtilen süreler geçmiş olsa bile kasten işlenen bir suçtan dolayı bir yıl veya daha fazla süreyle hapis cezasına ya da affa uğramış olsa bile kılavuzda sayılan suçlardan mahkûm olmamayı arar. KİT sözleşmeli personel için ise taksirli suçlar hariç olmak üzere ağır hapis veya affa uğramış olsalar bile kılavuzda sayılan suçlardan hükümlü bulunmamayı arar. Suçların tam listesi iki bentte farklıdır; kılavuzdaki metni okuyun.</li>
        <li><b>Sağlık (e).</b> Memur ve sözleşmeli personel için “görevini devamlı yapmasına engel olabilecek akıl hastalığı bulunmamak”; KİT sözleşmeli personel için “görevini yapmalarına engel olabilecek akıl hastalığı veya bedensel engel ile engelli olmamak” şartı yazılıdır. Hangi durumun engel olacağına, resmî sağlık kurullarından alınan raporlar incelenerek ilgili kurumlar karar verir.</li>
      </ul>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 5–6, Başvurma Genel Şartları.</Kaynak>
    </>,
  },
];

export default function Sayfa() {
  const ist = [...istihdamlar.values()];
  // Açık dönem tablolarında KİT sözleşmeli personel kadrosu açan kurumlar (veriden)
  const kit = istihdamlar.get("kit-sozlesmeli-personel");
  const kitKurum = kit ? [...new Set(kit.acik.map((k) => k.kurum))].map((a) => kurumlar.get(slug(a))).filter((g) => !!g) : [];
  return <KilavuzYazisi yol={[["/", "Kadro ara"], ["/tercih-rehberi/", "Tercih rehberi"], [YOL, "Memur ve sözleşmeli personel"]]}
    baslik="Memur, sözleşmeli personel ve KİT sözleşmeli personel: kılavuz ne diyor?" etiket={`${SORULAR.length} soru · ${K} · sayfa numarasıyla`} sorular={SORULAR}
    giris={<>
      <p>Bu yazı, KPSS kılavuzunda üç istihdam şekli için <b>ayrıca</b> yazılan hükümleri özetler. Maaş, izin, kadroya geçiş gibi konular kılavuzda yer almadığı için burada da yoktur; bunları kadroyu ilan eden kurumdan öğrenin. Hükümler <Dis href={KILAVUZ}>{KILAVUZ_DONEM_AD} Tercih Kılavuzu</Dis>&apos;ndan alınmıştır.</p>
      <p>{ACIK_AD} kadro tablolarındaki dağılım: {ist.map((g, i) => <span key={g.slug}>{i > 0 && ", "}<Link href={`/istihdam/${g.slug}/`} prefetch={false}>{istihdamKucuk(g.ad)}</Link> {sayi(g.acik.length)} kadro kodu</span>)}.</p>
    </>}
    sonra={<>
      {kitKurum.length > 0 && <section aria-labelledby="kit-kurumlar">
        <h2 id="kit-kurumlar">{ACIK_AD}&apos;de KİT sözleşmeli personel pozisyonu açan kurumlar</h2>
        <p>Kadro tablolarındaki istihdam şekli sütununa göre:</p>
        <ul>{kitKurum.map((g) => <li key={g!.slug}><Link href={`/kurum/${g!.slug}/`} prefetch={false}>{g!.ad}</Link></li>)}</ul>
        <Kaynak>ÖSYM {ACIK_AD} tercih kılavuzu kadro tabloları (Tablo-1, 2, 3), “istihdam şekli” sütunu.</Kaynak>
      </section>}
      <Yorum>İstihdam şekli kadronun statüsüdür, unvanı değildir: kadro tablolarında “Memur” hem bir istihdam şekli hem de bir unvan olarak geçer. Tercih etmeden önce kadronun her iki sütununu da okuyun.</Yorum>
    </>} />;
}
