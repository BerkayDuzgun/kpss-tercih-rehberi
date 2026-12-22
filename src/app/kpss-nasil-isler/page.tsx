import { DonemUyarisi } from "@/components/DonemUyarisi";
import Link from "next/link";
import { Fragment } from "react";
import { AdSlot } from "@/components/AdSlot";
import type { ReactNode } from "react";
import { SurecSemasi, type Adim } from "@/components/SurecSemasi";
import { pageMeta } from "@/lib/site";
import { TestIstatistik } from "@/components/NetHesap";
import { P3_AGIRLIK, PUAN_TAHMINI_YOK, TESTLER, TEST_ADI, hesapVerisiMi } from "@/lib/hesap";
import hesapJson from "../../../public/data/hesap.json";

export const metadata = pageMeta("KPSS nasıl işler? Sınavdan atamaya 7 adım – Kadro Yolu",
  "KPSS puanı, P3/P93/P94 puan türleri, nitelik kodları, 30 tercih, yerleştirme ve atama: ÖSYM kılavuzundaki maddelerle adım adım.", "/kpss-nasil-isler/");

/* Resmî adresler: scripts/sources.json ve data/raw/manifest.json kayıtlarından ya da kılavuz metninden alınmıştır. */
const KILAVUZ = "https://dokuman.osym.gov.tr/pdfdokuman/2026/KPSS/TERCIH1/kilavuz_t1d03072026.pdf";
const AIS = "https://ais.osym.gov.tr";
const OSYM = "https://www.osym.gov.tr";
const TABLO_2026_2 = {
  lisans: "https://dokuman.osym.gov.tr/web/2026/12/tablo-3-lisans-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-9h81io-16151244.pdf",
  onlisans: "https://dokuman.osym.gov.tr/web/2026/12/tablo-2on-lisans-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-mbv6da-16151005.pdf",
  ortaogretim: "https://dokuman.osym.gov.tr/web/2026/12/tablo-1ortaogretim-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-wc0ydr-16151005.pdf",
};
const NITELIK_2026_2 = "https://dokuman.osym.gov.tr/web/2026/12/lisans-mezunlari-cin-nitelik-kodlari-yas7q7-16152004.pdf";
const OZEL_2026_2 = "https://dokuman.osym.gov.tr/web/2026/12/ozel-kosullar-5mwc6p-16151653.pdf";

function Dis({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function Kaynak({ children }: { children: ReactNode }) {
  return <p className="border-l-2 border-cizgi-koyu pl-3 text-sm text-soluk"><span className="etiket mr-1.5">Kaynak</span>{children}</p>;
}

/** scripts/build_hesap.py'nin PDF'lerden ürettiği 2026 değerleri; derleme anında okunur */
const P3 = hesapVerisiMi(hesapJson) ? hesapJson.puanTurleri.P3 : null;
const LISANS_KILAVUZU = "2026 KPSS Kılavuzu (Lisans)";
const SAYISAL = "ÖSYM, 2026-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler";

/** KPSSP3 puanının resmî hesap yolu: 2026 KPSS Kılavuzu (Lisans) madde 3.10 ve Tablo-2; 2026 değerleri sayısal bilgiler Tablo 2 */
function PuanHesabi() {
  return <>
    <h3 id="puan-hesabi" className="mt-6 mb-2 text-lg font-semibold text-lacivert">KPSSP3 puanı nasıl hesaplanır?</h3>
    <p>Her testte doğru sayısından yanlış sayısının dörtte biri çıkarılarak net bulunur. Netler, o testin ortalaması ve standart sapmasıyla standart puana çevrilir; bir testte en az 1 neti olmayan adaya o testin standart puanı ve o testi içeren puan türü hesaplanmaz. Standart puanlar Tablo-2&apos;deki ağırlıklarla toplanarak ağırlıklı standart puan (ASP) bulunur. KPSSP3 için ağırlıklar {TESTLER.map((k, i) => <span key={k}>{i > 0 && ", "}{TEST_ADI[k]} <span className="font-mono tabular-nums">{P3_AGIRLIK[k].toLocaleString("tr-TR", { minimumFractionDigits: 2 })}</span></span>)} şeklindedir. KPSS puanı şu formülle 100 üzerinden hesaplanır:</p>
    <div role="region" aria-label="KPSS puanı formülü" tabIndex={0} className="max-w-full overflow-x-auto border border-cizgi bg-kart-2 px-3 py-2">
      <p className="m-0! font-mono text-sm whitespace-nowrap tabular-nums">KPSS puanı = 70 + 30 × [2 (ASP − X) − S] / ([2 (B − X)] − S)</p>
    </div>
    <p>Burada X, S ve B sırasıyla ASP dağılımının ortalaması, standart sapması ve en yüksek değeridir.</p>
    <Kaynak>{LISANS_KILAVUZU}, madde 3.10 “Değerlendirme”, s. 22–23 (net, standart puan, ASP, formül); Tablo-2 “KPSS Puan Türleri”, s. 36 (KPSSP3 ağırlıkları)</Kaynak>
    {P3 && <>
      <p>2026-KPSS Lisans&apos;ta testlerin net ortalamaları ve standart sapmaları:</p>
      <TestIstatistik k={P3} />
      <Kaynak>{SAYISAL}, Tablo 2 (s. 2), ham puan sütunları; yalnızca ilgili testte en az 1 neti olan adaylar dikkate alınmıştır</Kaynak>
    </>}
    <p><strong>{PUAN_TAHMINI_YOK}</strong> Kılavuz standart puanın ölçeğini de yazmaz. <Link href="/puan-hesapla/">Puan hesaplama</Link> sayfası netinizi, testlerdeki standart değerinizi ve hangi testin 1 netinin daha değerli olduğunu gösterir.</p>
  </>;
}

type Bolum = Adim & { id: string; baslik: string; ozet: string; govde: ReactNode };

const ADIMLAR: Bolum[] = [
  {
    no: 1, kisa: ["Sınav", "(KPSS)"], id: "sinav", baslik: "Sınav: KPSS puanı almak",
    ozet: "Önce KPSS'ye girip ilgili puanı almanız gerekir.",
    govde: <>
      <p>Kamu kurumlarının bazı kadro ve pozisyonlarına yerleştirmeyi ÖSYM, Genel Yönetmelik hükümlerine göre yapar (madde 1.1). KPSS-2026/1 tercihlerinde, 14 Temmuz 2024, 1 Eylül 2024 ve 15 Eylül 2024 tarihlerinde yapılan 2024-KPSS Lisans, Ön Lisans veya Ortaöğretim oturumlarından birine girmiş ve ilgili puanı almış olmak gerekiyordu (madde 1.3).</p>
      <p>Hangi sınavın puanının kullanılacağı KPSS-2025/2 ve KPSS-2026/1 kılavuzlarında 1.3 maddesinde yazılıdır. Bizim yorumumuz: her dönem değişebileceği için KPSS-2026/2 için bu bilgiyi o dönemin kılavuzundan kontrol edin.</p>
      <Kaynak><Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>, madde 1.1 ve 1.3</Kaynak>
    </>,
  },
  {
    no: 2, kisa: ["Puan", "türü"], id: "puan-turleri", baslik: "Puan türleri: P3, P93, P94",
    ozet: "Mezuniyet düzeyiniz hangi puanla yarışacağınızı belirler.",
    govde: <>
      <p>Yerleştirmede lisans mezunları için KPSSP3, ön lisans mezunları için KPSSP93, ortaöğretim mezunları için KPSSP94 puanı kullanılır (madde 1.4).</p>
      <p>Yerleştirme sırasında sınava girdiğiniz öğrenim düzeyi, cinsiyet ve mezun olduğunuz program ile kadronun istediği nitelikler karşılaştırılır; birinde bile tutarsızlık varsa o tercih iptal edilir (madde 4.3).</p>
      <Kaynak><Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>, madde 1.4 ve 4.3</Kaynak>
      <PuanHesabi />
    </>,
  },
  {
    no: 3, kisa: ["Tercih", "kılavuzu"], id: "tercih-kilavuzu", baslik: "Tercih kılavuzu: hangi kadrolar açık?",
    ozet: "ÖSYM her dönem açılan kadroları kılavuzla yayımlar.",
    govde: <>
      <p>Tercih kılavuzu, atama izni alınmış kadro ve pozisyonları, bunlar için aranan nitelikleri ve kontenjanları içerir (madde 1.2). Kadrolar düzeye göre üç tabloda yer alır: Tablo-1 ortaöğretim, Tablo-2 ön lisans, Tablo-3 lisans (madde 3.2).</p>
      <p>KPSS-2026/2 için ÖSYM&apos;nin yayımladığı tablolar: <Dis href={TABLO_2026_2.lisans}>Tablo-3 (lisans)</Dis>, <Dis href={TABLO_2026_2.onlisans}>Tablo-2 (ön lisans)</Dis>, <Dis href={TABLO_2026_2.ortaogretim}>Tablo-1 (ortaöğretim)</Dis>. Bu sayfadaki genel kurallar KPSS-2026/1 kılavuzundan alınmıştır; 2026/2 kılavuzunun genel bilgiler bölümü elimizde olmadığından tercih yapmadan önce onu da okuyun.</p>
      <Kaynak><Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>, madde 1.2 ve 3.2</Kaynak>
      <p><Link href="/" className="dg-sade">Kadro aramasına git</Link></p>
    </>,
  },
  {
    no: 4, kisa: ["Nitelik", "kodları"], id: "nitelik-kodlari", baslik: "Nitelik kodları: kadroya uyuyor musunuz?",
    ozet: "Bölüm kodlarından biri yeter; diğer şartların hepsi gerekir.",
    govde: <>
      <p>Her kadronun “Aranan Nitelik Kodları” sütunu, hangi bölüm mezununu ve hangi belgeleri istediğini gösterir (madde 3.3). Bir kadro için birden fazla bölüm veya program yazılmışsa <strong>bunlardan birinden</strong> mezun olmanız yeterlidir (madde 3.3, Diğer Hususlar 3.3).</p>
      <p>Öğrenim koşuluna ek olarak sertifika, sürücü belgesi, cinsiyet ya da “Bakınız: Başvurma Özel Şartları” gibi diğer şartların <strong>tümünü</strong> taşımanız gerekir (Diğer Hususlar 3.2; Başvurma Özel Şartları giriş). Esas alınan, unvanınız değil mezun olduğunuz alan veya programdır (Diğer Hususlar 3.13).</p>
      <Kaynak><Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>, madde 3.3; Başvuru Genel Şartları, Başvurma Özel Şartları ve Diğer Hususlar 3.2, 3.3, 3.13. KPSS-2026/2 kod listeleri: <Dis href={NITELIK_2026_2}>lisans nitelik kodları</Dis>, <Dis href={OZEL_2026_2}>özel koşullar</Dis>.</Kaynak>
      <div className="flex flex-wrap gap-2">
        <Link href="/nitelik-kodlari/" className="dg-sade">Nitelik kodu sorgula</Link>
        <Link href="/kadro-robotu/" className="dg-sade">Kadro robotu: bölümünüze uygun kadrolar</Link>
      </div>
    </>,
  },
  {
    no: 5, kisa: ["Tercih", "(en çok 30)"], id: "tercih", baslik: "Tercih: en fazla 30 kadro, istek sıranızla",
    ozet: "Tercihler ÖSYM Aday İşlemleri Sistemi'nden internetle yapılır.",
    govde: <>
      <p>En fazla 30 kadro veya pozisyonu istek sıranıza göre yazarsınız; yalnızca elektronik ortamda yapılan tercihler geçerlidir (madde 3.4). Tercihler ÖSYM&apos;nin internet sayfasındaki Aday İşlemleri alanından gönderilir (madde 3.5) ve tercih süresi bitene kadar <Dis href={AIS}>ais.osym.gov.tr</Dis> adresinden değiştirilebilir (madde 3.3). Mezun olduğunuz alan kadronun nitelikleriyle uyumlu değilse sistem o tercihi onaylamanıza izin vermez (madde 3.6).</p>
      <p>Tercihleri kaydettikten sonra yerleştirme ücretini süresi içinde yatırmayan adayların tercihleri geçersiz sayılır (madde 3.6; ücret ve son gün her dönemin kılavuzunda yazılıdır). Diplomaya tercihlerin gönderildiği gün, sertifika ve sürücü belgesi gibi belgelere tercih süresinin son günü itibarıyla sahip olmanız gerekir (madde 3.7, Diğer Hususlar 3.1).</p>
      <Kaynak><Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>, madde 3.3–3.7, Diğer Hususlar 3.1</Kaynak>
      <p className="flex flex-wrap gap-2"><Link href="/tercihlerim/" className="dg-sade">Tercih taslağınızı hazırlayın</Link><Link href="/tercih-rehberi/#tercih" className="dg-sade">Tercih adım adım: KPSS tercih rehberi</Link></p>
    </>,
  },
  {
    no: 6, kisa: ["Yerleştirme"], id: "yerlestirme", baslik: "Yerleştirme: puan ve tercih sırası",
    ozet: "ÖSYM, şartları taşıyan adayları puan sırasına göre yerleştirir.",
    govde: <>
      <p>Yerleştirme ÖSYM tarafından merkezi olarak yapılır (madde 4.1). Adaylar puanlarına ve tercih sıralarına göre yerleştirilir: daha yüksek puanlı biri yerleştiği için birinci tercihinize yerleşemezseniz ikincisine, sonra üçüncüsüne bakılır. Son tercihinize de daha yüksek puanlı biri yerleşirse hiçbir kadroya yerleşemezsiniz (madde 4.5).</p>
      <p>Puanlar eşitse önce mezun olana, o da aynıysa yaşı büyük olana öncelik verilir (madde 4.2). Nitelikleri tutmayan tercihler yerleştirmede iptal edilir (madde 4.3). Tercih işlemlerinin ilk günü 65 yaşını doldurmuş olanlar tercih yapamaz (madde 4.6).</p>
      <Kaynak><Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>, madde 4.1, 4.2, 4.3, 4.5 ve 4.6</Kaynak>
    </>,
  },
  {
    no: 7, kisa: ["Sonuç", "ve atama"], id: "sonuc", baslik: "Sonuç ve sonrası: kuruma başvuru, atama",
    ozet: "Yerleştiğiniz kuruma kendiniz başvurursunuz.",
    govde: <>
      <p>Sonuçları T.C. kimlik numaranız ve şifrenizle ÖSYM&apos;nin internet sayfasından öğrenirsiniz; adaylara posta ile belge gönderilmez (bölüm 5). Yerleştiğiniz kuruma atanmak için doğrudan siz başvurursunuz; hangi belgelerin hangi tarihe kadar nereye teslim edileceğini o kurum bildirir (bölüm 5).</p>
      <p>ÖSYM&apos;nin yerleştirdiği adaylar, başka bir sınav veya mülakat yapılmadan kurumlarca doğrudan atanır. Atama için gereken niteliklere sahip olmayan veya belgelerini süresinde teslim etmeyen adayların ataması yapılmaz (bölüm 6). Sonucun incelenmesini isteyenler sonuçların açıklanmasından itibaren en geç 10 gün içinde ÖSYM&apos;ye dilekçe ile başvurur (bölüm 8).</p>
      <Kaynak><Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>, bölüm 5, 6 ve 8 · Sonuç duyuruları: <Dis href={OSYM}>osym.gov.tr</Dis></Kaynak>
    </>,
  },
];

const KARISANLAR: [string, string][] = [
  ["Yerleşmek, atanmak demek değildir.", "Nitelikleri taşımayan veya belgelerini süresinde kuruma teslim etmeyen adayın ataması yapılmaz (bölüm 6)."],
  ["Yüksek puan tek başına hak doğurmaz.", "Kılavuzun ifadesiyle: “KPSS'de yüksek puan almak, bu kılavuzda yer alan kadro ve pozisyonlara yerleştirmede tek başına bir hak teşkil etmeyecektir.” (bölüm 7)."],
  ["Yerleştiğiniz puanla yeniden başvuramazsınız.", "B grubu bir kadroya merkezi yerleştirmeyle yerleşen aday, yerleştiği puanla sonraki alımlara başvuramaz (madde 1.5)."],
  ["Unvan değil, program esas alınır.", "Örneğin “Sağlık Teknikeri” unvanıyla başka bir programdan mezun olan aday, belirli programları isteyen 3017 kodlu kadroya başvuramaz (Diğer Hususlar 3.13)."],
  ["İl düzeyindeki kadro, il merkezi demek değildir.", "İl düzeyinde gösterilen kadroya yerleşen aday, kurumun ihtiyacına göre o ilin ilçelerine atanabilir (Diğer Hususlar 3.14)."],
];

export default function Sayfa() {
  return (
    <article className="yazi">
      <h1>KPSS nasıl işler?</h1>
      <p className="etiket -mt-2">7 adım · KPSS-2026/1 kılavuzu</p>
      <DonemUyarisi />
      <p>KPSS ile kamuda kadroya yerleşmek sınavla başlar, kurumun atamasıyla biter. Aşağıdaki adımlar ÖSYM&apos;nin <Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>&apos;nun özetidir; parantez içindeki madde numaraları o kılavuza aittir. Sitemiz ÖSYM&apos;nin resmî sitesi değildir. Her dönemin kılavuzu ayrı yayımlandığı için tercih yapmadan önce güncel kılavuzu okuyun.</p>

      <SurecSemasi adimlar={ADIMLAR} />
      <ol>
        {ADIMLAR.map((a) => (
          <li key={a.id} className="mb-0">
            <a href={`#${a.id}`} className="inline-flex min-h-11 min-w-11 items-center">{a.baslik.split(":")[0]}</a>
            <span className="text-soluk">: {a.ozet}</span>
          </li>
        ))}
      </ol>

      {ADIMLAR.map((a, i) => (
        <Fragment key={a.id}>
          <section aria-labelledby={a.id}>
            <h2 id={a.id}><span className="mr-2 font-mono text-soluk">{String(a.no).padStart(2, "0")}</span>{a.baslik}</h2>
            {a.govde}
          </section>
          {(i === 2 || i === 5) && <AdSlot yer="icerik" />}
        </Fragment>
      ))}

      <aside aria-labelledby="karisanlar" className="yuzey mt-10 p-4">
        <h2 id="karisanlar" className="mt-0!">Sık karıştırılanlar</h2>
        <ul className="mb-0! list-none! pl-0!">
          {KARISANLAR.map(([b, a]) => <li key={b} className="border-t border-cizgi py-2 first:border-t-0"><strong className="text-lacivert">{b}</strong> {a}</li>)}
        </ul>
        <p className="mb-0! mt-2 text-sm text-soluk">Kaynak: <Dis href={KILAVUZ}>KPSS-2026/1 Tercih Kılavuzu</Dis>. Diğer sorular için <Link href="/sss/">sık sorulan sorular</Link> sayfasına bakın.</p>
      </aside>
    </article>
  );
}
