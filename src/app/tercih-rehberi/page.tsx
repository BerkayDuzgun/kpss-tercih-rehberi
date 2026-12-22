import { DonemUyarisi } from "@/components/DonemUyarisi";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/Acilis";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("KPSS tercihi nasıl yapılır? Kılavuz rehberi – Kadro Yolu",
  "KPSS tercihi adım adım, nitelik kodu okuma, P3/P93/P94, taban puanın anlamı, öğrenim düzeyleri ve tercih sonrası belgeler: ÖSYM belgelerinden, sayfasıyla.", "/tercih-rehberi/");

/* Bu sayfadaki her bilgi aşağıdaki ÖSYM belgelerinden alındı (data/raw/manifest.json). Belgede bulunmayan kural yazılmaz.
   Sayfa: kılavuzda belgenin üzerindeki basılı numara (kapaktan sonraki ilk sayfa 1), tablo ve listelerde PDF sayfası. */
const KILAVUZ = "https://dokuman.osym.gov.tr/pdfdokuman/2026/KPSS/TERCIH1/kilavuz_t1d03072026.pdf";
const TABLO3 = "https://dokuman.osym.gov.tr/web/2026/12/tablo-3-lisans-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-9h81io-16151244.pdf";
const NITELIK = "https://dokuman.osym.gov.tr/web/2026/12/lisans-mezunlari-cin-nitelik-kodlari-yas7q7-16152004.pdf";
const OZEL = "https://dokuman.osym.gov.tr/web/2026/12/ozel-kosullar-5mwc6p-16151653.pdf";
const TABLO = {
  "2026-1": ["https://dokuman.osym.gov.tr/pdfdokuman/2026/KPSS/TERCIH1/tablo1_t1d03072026.pdf", "https://dokuman.osym.gov.tr/pdfdokuman/2026/KPSS/TERCIH1/tablo2_t1d03062026.pdf", "https://dokuman.osym.gov.tr/pdfdokuman/2026/KPSS/TERCIH1/tablo3_t1d03072026.pdf"],
  "2026-2": ["https://dokuman.osym.gov.tr/web/2026/12/tablo-1ortaogretim-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-wc0ydr-16151005.pdf", "https://dokuman.osym.gov.tr/web/2026/12/tablo-2on-lisans-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-mbv6da-16151005.pdf", TABLO3],
} as const;
const PUANLAR = "https://dokuman.osym.gov.tr/web/2026/7/kpss-20261-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-lsans-24q42vum.pdf";
const K = "KPSS-2026/1 Tercih Kılavuzu (ÖSYM, Temmuz 2026)";

function Dis({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
function Kaynak({ children }: { children: ReactNode }) {
  return <p className="border-l-2 border-cizgi-koyu pl-3 text-sm text-soluk"><span className="etiket mr-1.5">Kaynak</span>{children}</p>;
}

/** Soru, sayfada görünen kısa yanıt (FAQPage ile birebir aynı metin) ve ayrıntı */
const SORULAR: { id: string; soru: string; yanit: string; govde: ReactNode }[] = [
  {
    id: "tercih", soru: "KPSS tercihi nasıl yapılır?",
    yanit: "Tercihler yalnızca internetten, ÖSYM Aday İşlemleri Sistemi'nden yapılır. En fazla 30 kadro veya pozisyonun kodunu istek sıranıza göre yazarsınız, ekranda “Tercihleriniz … tarihinde ÖSYM'ye bildirilmiştir.” ifadesini görürsünüz ve süresi içinde yerleştirme ücretini yatırırsınız. Ücreti yatırılmayan tercihler geçersiz sayılır.",
    govde: <>
      <ol>
        <li>Kılavuzdaki tablolardan size uygun kadroları belirleyin: Tablo-1 ortaöğretim, Tablo-2 ön lisans, Tablo-3 lisans mezunları içindir. Her kadronun “Aranan Nitelik Kodları” sütununu inceleyin ve sistemde kayıtlı mezun olduğunuz alanı kontrol edin (madde 3.2–3.3).</li>
        <li>30&apos;u geçmemek üzere istek sıranıza göre bir liste hazırlayın. Bu liste ÖSYM&apos;ye posta ile ya da elden verilmez; yalnızca elektronik ortamda yapılan tercihler geçerlidir (madde 3.4).</li>
        <li>ÖSYM&apos;nin internet sayfasındaki “Aday İşlemleri” alanına T.C. Kimlik Numaranız ve şifrenizle girin, “Tercih Bildir”e tıklayın ve kadro kodlarını sırasıyla yazın. Mezun olduğunuz alan kadronun nitelikleriyle uyumlu değilse sistem tercihi onaylamanıza izin vermez (madde 3.5–3.6).</li>
        <li>İşlemi bitirince “Tercihleriniz … tarihinde ÖSYM&apos;ye bildirilmiştir.” ifadesini görmeniz gerekir; “Yazdır” ile çıktı alıp saklayın (madde 3.6).</li>
        <li>Yerleştirme ücretini yatırın. KPSS-2026/1&apos;de ücret 170,00 TL&apos;ydi; bankadan ödemede son gün 17 Temmuz 2026 mesai bitimi, ÖSYM internet sayfasından kartla ödemede 17 Temmuz 2026 saat 23.59&apos;du. Süresinde yatırılmayan tercihler geçersiz sayılır, yatırılan ücret iade edilmez. Şehit eşi, şehit çocuğu, gazi, gazi eşi ve gazi çocuklarından ücret alınmaz; bunun için yakınlık bilgisinin SGK&apos;dan ÖSYM sistemine işletilmiş olması gerekir (madde 3.6).</li>
        <li>Tercih süresi bitene kadar tercihlerinizi <Dis href="https://ais.osym.gov.tr">ais.osym.gov.tr</Dis> adresinden değiştirebilirsiniz; süre bitince değişiklik yapılamaz. Tercih değişikliği veya iptali isteyen dilekçelere işlem yapılmaz (madde 3.3).</li>
      </ol>
      <p>KPSS-2026/1 tercihleri 9–16 Temmuz 2026 tarihleri arasında alındı (madde 3.1). Tarih ve ücret her dönemin kılavuzunda ayrıca ilan edilir; KPSS-2026/2 kılavuzunun genel bölümü arşivimizde olmadığından güncel tarih ve ücreti o kılavuzdan kontrol ediniz.</p>
      <p><Link href="/tercihlerim/">Tercih taslağınızı hazırlayın</Link> · <Link href="/kpss-nasil-isler/">Sınavdan atamaya 7 adım</Link></p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 1–2, madde 3.1–3.6.</Kaynak>
    </>,
  },
  {
    id: "nitelik-kodu", soru: "Nitelik kodu nasıl okunur?",
    yanit: "Kadro tablosunda her kadronun yanında dört haneli nitelik kodları bulunur. Mezun olunan program veya alan koşulu birden fazlaysa birini karşılamanız yeterlidir; sertifika, sürücü belgesi, cinsiyet, yabancı dil ve “Bakınız: Başvurma Özel Şartları” gibi diğer şartların ise tamamını taşımanız gerekir.",
    govde: <>
      <p>KPSS-2026/2 Tablo-3&apos;te her satırda ÖSYM kodu, kurum adı, istihdam şekli, kadro unvanı, il, ilçe, birim, teşkilat, adet ve “Nit1”den “Nit19”a kadar nitelik kodu sütunları yer alır. Kodların anlamı iki ayrı listededir:</p>
      <ul>
        <li><b>Öğrenim koşulları</b> “Nitelik Kodu / Öğrenim Koşulu” listesindedir. Örneğin 4001 “Herhangi bir lisans programından mezun olmak.”, 4003 “Türk Dili ve Edebiyatı lisans programından mezun olmak.” anlamına gelir.</li>
        <li><b>Özel koşullar</b> “Kodu / Nitelik Adı” listesindedir: 1101 “Cinsiyeti erkek olmak.”, 1103 “Cinsiyeti kadın olmak.”, 6205 MEB onaylı aşçılık sertifikası, 6501–6517 sürücü belgesi sınıfları, 6551 özel güvenlik görevlisi kimlik kartı; 6903, 6905 gibi 69 ile başlayan kodlar ise YDS yabancı dil düzeyleridir.</li>
      </ul>
      <p>Bir kadro için mezun olunan program/alan koşulu birden fazla ise bunlardan birinin karşılanması yeterlidir (s. 1). Bunun dışında kadronun karşısındaki başvuru şartlarının tamamını taşımanız gerekir. Açıklaması “Bakınız: Başvurma Özel Şartları” ile başlayan bir kod varsa (ör. 6262 “Bakınız: Başvurma Özel Şartları - Temizlik”), kılavuzun Başvurma Özel Şartları bölümündeki ilgili maddeyi de okuyun; bu şartları taşımayan adaylar yerleşseler bile atanamaz (s. 6).</p>
      <p><Link href="/nitelik-kodlari/">Nitelik kodunuzu sorgulayın</Link> · <Link href="/kadro-robotu/">Bölümünüze uygun kadroları bulun</Link></p>
      <Kaynak><Dis href={TABLO3}>KPSS-2026/2 Tablo-3, lisans kadroları (ÖSYM, Aralık 2026)</Dis>, PDF s. 1; <Dis href={NITELIK}>KPSS-2026/2 lisans nitelik kodları (Aralık 2026)</Dis>, PDF s. 1; <Dis href={OZEL}>KPSS-2026/2 özel koşullar (Aralık 2026)</Dis>, PDF s. 1; <Dis href={KILAVUZ}>{K}</Dis>, s. 1 (Dikkat kutusu) ve s. 6 (Başvurma Özel Şartları).</Kaynak>
    </>,
  },
  {
    id: "puan-turu", soru: "KPSS P3, P93 ve P94 puanları hangi kadrolarda kullanılır?",
    yanit: "Lisans mezunlarının tercih edebileceği kadrolarda (Tablo-3) KPSSP3, ön lisans mezunlarının kadrolarında (Tablo-2) KPSSP93, ortaöğretim mezunlarının kadrolarında (Tablo-1) KPSSP94 puanı kullanılır.",
    govde: <>
      <table className="mb-3 w-full border border-cizgi text-sm">
        <thead className="bg-lacivert-acik text-left"><tr><th scope="col" className="p-2">Öğrenim düzeyi</th><th scope="col" className="p-2">Kılavuz tablosu</th><th scope="col" className="p-2">Puan türü</th></tr></thead>
        <tbody className="divide-y divide-cizgi">
          <tr><td className="p-2">Lisans</td><td className="p-2">Tablo-3</td><td className="p-2 font-mono">KPSSP3</td></tr>
          <tr><td className="p-2">Ön lisans</td><td className="p-2">Tablo-2</td><td className="p-2 font-mono">KPSSP93</td></tr>
          <tr><td className="p-2">Ortaöğretim</td><td className="p-2">Tablo-1</td><td className="p-2 font-mono">KPSSP94</td></tr>
        </tbody></table>
      <p>Sitedeki düzey seçimi bu üç tabloya karşılık gelir. KPSSP3 puanının hesap yolu ve 2026 test ortalamaları <Link href="/puan-hesapla/">net hesaplama sayfasında</Link> kaynaklarıyla yer alır.</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 1, madde 1.4 ve 3.2.</Kaynak>
    </>,
  },
  {
    id: "taban-puan", soru: "Taban puan ne demek, neden boş olabilir?",
    yanit: "Sitemizdeki taban, ÖSYM'nin yerleştirme sonuçlarında her kadro için açıkladığı “En Küçük Puan”dır: o dönem o kadroya yerleşen adayların en düşük puanı. Kadroya kimse yerleşmediyse ÖSYM listesinde puan yerine “--” yazar ve sitemizde “yerleşen yok” görünür. Açık dönemdeki bir kadronun önceki dönemde karşılığı bulunamazsa “—” gösterilir.",
    govde: <>
      <p>ÖSYM&apos;nin yerleştirme sonuçları listesinde her kadro için kontenjan sayısı, yerleşen aday sayısı, boş kalan kontenjan sayısı, en küçük puan ve en büyük puan yer alır. Örneğin KPSS-2026/1 lisans listesinde 301017843 kodlu Yükseköğretim Kurulu Başkanlığı Bilgisayar İşletmeni kadrosunda kontenjan 1, yerleşen 0 ve boş kalan 1&apos;dir; en küçük ve en büyük puan sütunlarında “--” yazar (PDF s. 14).</p>
      <p>Kılavuza göre “KPSS&apos;de yüksek puan almak, bu kılavuzda yer alan kadro ve pozisyonlara yerleştirmede tek başına bir hak teşkil etmeyecektir.” (Bölüm 7). Bizim yorumumuz: taban bir baraj değil, o dönemin kontenjanına ve tercih eden adaylara göre oluşmuş bir sonuçtur.</p>
      <p>Kılavuza göre aynı puanı alan adaylar arasında önce mezun olmuş olana, mezuniyet tarihi de aynıysa yaşı büyük olana öncelik tanınır (madde 4.2).</p>
      <p>Kadro kodları her dönemin tablosunda yeniden verilir. Tablolardaki kodlara bakınca (ÖSYM bunu ayrıca açıklamaz) ilk hanenin tabloyu, sonraki iki hanenin dönemi gösterdiği görülür: ortaöğretimde (Tablo-1) KPSS-2026/1 kodları 101, KPSS-2026/2 kodları 102; ön lisansta (Tablo-2) 201 ve 202; lisansta (Tablo-3) 301 ve 302 ile başlar. Bu yüzden açık dönem kadrosunun tabanını, önceki dönemde aynı kurum, unvan, il ve bölüm kodlarıyla açılan kadrodan buluruz; yöntem <Link href="/hakkinda/">Hakkında sayfasında</Link> anlatılır. “≈” işareti yalnızca kurum, unvan ve ilin eşleştiğini gösterir.</p>
      <Kaynak><Dis href={PUANLAR}>KPSS-2026/1 yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar, lisans (ÖSYM, Temmuz 2026)</Dis>, PDF s. 1 ve 14; <Dis href={KILAVUZ}>{K}</Dis>, s. 4 (madde 4.2) ve s. 5 (Bölüm 7); kadro kodları: KPSS-2026/1 Tablo-<Dis href={TABLO["2026-1"][0]}>1</Dis>, <Dis href={TABLO["2026-1"][1]}>2</Dis>, <Dis href={TABLO["2026-1"][2]}>3</Dis> (Temmuz 2026) ve KPSS-2026/2 Tablo-<Dis href={TABLO["2026-2"][0]}>1</Dis>, <Dis href={TABLO["2026-2"][1]}>2</Dis>, <Dis href={TABLO["2026-2"][2]}>3</Dis> (Aralık 2026), her biri PDF s. 1.</Kaynak>
    </>,
  },
  {
    id: "ogrenim-duzeyi", soru: "Ortaöğretim, ön lisans ve lisans kadroları arasındaki fark nedir?",
    yanit: "Kadrolar öğrenim düzeyine göre üç ayrı tabloda verilir ve her tablonun puan türü farklıdır. Tercihlerin geçerli olması için tercihleri ÖSYM'ye gönderdiğiniz gün itibarıyla, sınava girdiğiniz öğrenim düzeyindeki bir okul veya programdan mezun olmanız gerekir.",
    govde: <>
      <p>Tercihleri gönderdiğiniz gün mezun durumda değilseniz, yerleştirilseniz bile atamanız yapılmaz (Bölüm 2). Aynı öğrenim düzeyinde birden fazla diplomanız varsa, sistemde kayıtlı tüm diplomalarınızdaki program/alanlara yönelik tercih yapabilirsiniz (madde 3.7).</p>
      <p>Eğitim bilgileriniz ortaöğretimde MEB e-Okul&apos;dan, yükseköğretimde YÖKSİS&apos;ten veya ÖSYM arşivinden gelir. Eksik ya da hatalı bilgi varsa tercih süresi içinde okulunuza başvurarak düzeltilmesini sağlamanız gerekir. Tercih bildirdikten sonra eğitim bilginiz değişirse tercihlerinizi tercih süresi içinde yeniden bildirmelisiniz; eski bilgiye göre yapılmış tercihler geçersiz hâle gelebilir (madde 3.7).</p>
      <p>Yerleştirmede sınava girilen öğrenim düzeyi, cinsiyet, mezun olunan program/alan ile kadronun aranan nitelikleri arasındaki tutarlılık kontrol edilir; birinde bile tutarsızlık varsa tercih iptal edilir (madde 4.3).</p>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 1 (Bölüm 2), s. 2–3 (madde 3.7), s. 4 (madde 4.3).</Kaynak>
    </>,
  },
  {
    id: "belgeler", soru: "Tercihten sonra hangi belgeler ve süreler önemlidir?",
    yanit: "Diplomaya veya geçici mezuniyet belgesine tercihleri gönderdiğiniz gün, sertifika ve sürücü belgesi gibi belgelere tercih işlemlerinin son günü itibarıyla sahip olmanız gerekir; bu belgeler ÖSYM'ye gönderilmez. Yerleşirseniz atama için gereken evrakı ve teslim tarihini doğrudan yerleştiğiniz kurumdan öğrenirsiniz. Yerleştirme sonucunun incelenmesini sonuçların açıklanmasından itibaren en geç 10 gün içinde isteyebilirsiniz.",
    govde: <>
      <ul>
        <li><b>Belgeler:</b> Diploma veya geçici mezuniyet belgesi tercihlerin gönderildiği gün; özel güvenlik görevlisi kimlik kartı, sürücü belgesi, sertifika gibi belgeler tercih işlemlerinin son günü itibarıyla gerekir. Bu belgeleri ÖSYM&apos;ye göndermeyin; gönderilen belgeler işleme alınmaz (s. 3–4).</li>
        <li><b>Sonuç:</b> Yerleştirme sonucunuzu T.C. Kimlik Numaranız ve şifrenizle ÖSYM&apos;nin internet sayfasından öğrenirsiniz; size ve kurumlara posta ile belge gönderilmez (Bölüm 5).</li>
        <li><b>Atama:</b> Yerleşen adaylar doğrudan yerleştikleri kuruma başvurur; gereken evrakı ve teslim tarihini o kurumdan öğrenir. Atama başka bir sınav veya mülakat yapılmadan yapılır; atama için öngörülen niteliklere sahip olmayan ya da belgelerini süresinde teslim etmeyen adayların ataması yapılmaz (Bölüm 5–6).</li>
        <li><b>İnceleme ve dava:</b> Yerleştirme sonucunun incelenmesi için sonuçların açıklanmasından itibaren en geç 10 gün içinde “Genel Amaçlı Dilekçe” ile ve ücret dekontunu ekleyerek ÖSYM&apos;ye başvurulur. Dava açma süresi de 10 gündür ve itiraz bu süreyi durdurmaz (Bölüm 8).</li>
        <li><b>Sonraki alımlar:</b> Merkezi yerleştirmeyle B grubundaki bir kadroya yerleşen adaylar, yerleştirmelerine esas alınan puanla sonraki personel alımlarına başvuramaz (madde 1.5). Gitmeyeceğiniz kadroyu tercih etmeyin.</li>
      </ul>
      <Kaynak><Dis href={KILAVUZ}>{K}</Dis>, s. 1 (madde 1.5), s. 3–4 (madde 3.7), s. 4 (Bölüm 5–6), s. 5 (Bölüm 8).</Kaynak>
    </>,
  },
];

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map((s) => ({ "@type": "Question", name: s.soru, acceptedAnswer: { "@type": "Answer", text: s.yanit } })) };
  return (
    <article className="yazi">
      <JsonLd veri={ld} />
      <h1>KPSS tercih rehberi</h1>
      <p className="etiket -mt-2">6 soru · ÖSYM belgelerinden, sayfa numarasıyla</p>
      <DonemUyarisi />
      <p>Aşağıdaki yanıtlar yalnızca ÖSYM&apos;nin yayımladığı belgelere dayanır; her bölümün sonunda belge adı, sayfa ve tarih yazılıdır. Genel kurallar arşivimizdeki en yeni tam kılavuz olan <Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>&apos;ndan alınmıştır; KPSS-2026/2 için tablo ve kod listeleri kullanılmıştır. Kılavuz sayfa numaraları belgenin üzerindeki basılı numaralardır. Tercih yapmadan önce güncel dönemin kılavuzunu mutlaka okuyunuz.</p>
      <p>Ayrı yazılar: <Link href="/rehber/kpss-tercih-sartlari/" prefetch={false}>KPSS tercih şartları: kimler tercih yapabilir?</Link> · <Link href="/rehber/memur-sozlesmeli-personel-farki/" prefetch={false}>Memur, sözleşmeli personel ve KİT sözleşmeli personel</Link></p>
      <nav aria-label="Bu sayfada"><ol>{SORULAR.map((s) => <li key={s.id} className="mb-0"><a href={`#${s.id}`} className="inline-flex min-h-11 items-center">{s.soru}</a></li>)}</ol></nav>
      {SORULAR.map((s, i) => (
        <section key={s.id} aria-labelledby={s.id}>
          <h2 id={s.id}>{s.soru}</h2>
          <p className="border-l-4 border-bronz bg-kart p-3"><span className="etiket mr-1.5">Kısa yanıt</span>{s.yanit}</p>
          {s.govde}
          {i === 2 && <AdSlot yer="icerik" />}
        </section>
      ))}
    </article>
  );
}
