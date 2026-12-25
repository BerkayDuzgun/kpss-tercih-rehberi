import { SINAV_YILI } from "@/lib/donem";
import { AdSlot } from "@/components/AdSlot";
import { NetHesap, TestIstatistik } from "@/components/NetHesap";
import { P3_AGIRLIK, PUAN_TAHMINI_YOK, TESTLER, TEST_ADI, hesapVerisiMi } from "@/lib/hesap";
import hesapJson from "../../../public/data/hesap.json";
import { pageMeta } from "@/lib/site";
import { JsGerekir } from "@/components/JsGerekir";

const KILAVUZ = `${SINAV_YILI} KPSS Kılavuzu (Lisans)`;
const ondalik = (n: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2 });
/** scripts/build_hesap.py'nin PDF'lerden ürettiği dosya; derleme anında okunur */
const P3 = hesapVerisiMi(hesapJson) ? hesapJson.puanTurleri.P3 : null;

/** ÖSYM'nin resmî yöntemi; kaynak: 2026-KPSS Lisans Kılavuzu madde 3.10 (s. 22–23) ve Tablo-2 (s. 36); 2026 değerleri sayısal bilgiler Tablo 2 */
function NasilHesaplanir() {
  return (
    <section aria-labelledby="nasil-hesaplanir" className="yuzey mt-8 p-4 text-sm leading-relaxed md:p-5">
      <h2 id="nasil-hesaplanir" className="scroll-mt-20 text-lg font-semibold text-lacivert">KPSS puanı nasıl hesaplanır?</h2>
      <p className="mt-1 text-soluk">Lisans düzeyi (KPSSP3) için ÖSYM&apos;nin kılavuzda açıkladığı yöntem.</p>
      <ol className="mt-3 space-y-3">
        <li>
          <h3 className="font-semibold">1. Net (ham puan)</h3>
          <p>Her test kendi içinde değerlendirilir; doğru cevap sayısından yanlış cevap sayısının dörtte biri çıkarılarak ham puan (net) bulunur.</p>
        </li>
        <li>
          <h3 className="font-semibold">2. Standart puan (SP)</h3>
          <p>Her testin netleri, o testin ortalaması ve standart sapması kullanılarak standart puana çevrilir. Bir testte en az 1 neti bulunmayan adaya o test için standart puan hesaplanmaz; bu testi içeren puan türü de hesaplanmaz.</p>
          <p className="mt-2">Kılavuz standart puanın hangi ölçekte verildiğini (ör. ortalaması ve standart sapması kaç olacak şekilde) yazmaz. Bu yüzden hesaplayıcı standart değeri z = (net − ortalama) / standart sapma olarak gösterir; ÖSYM&apos;nin standart puanı bu değerden hesaplanır.</p>
          {P3 && <TestIstatistik k={P3} />}
          <p className="mt-1 text-xs text-soluk"><span className="etiket mr-1">Kaynak</span>ÖSYM, {SINAV_YILI}-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler, Tablo 2 (s. 2), ham puan ortalaması ve standart sapması. Tablonun notuna göre yalnızca sınavı geçerli ve ilgili testte en az 1 neti olan adaylar dikkate alınmıştır.</p>
        </li>
        <li>
          <h3 className="font-semibold">3. Ağırlıklı standart puan (ASP)</h3>
          <p>Standart puanlar Tablo-2&apos;deki ağırlıklarla toplanır. ASP için gereken standart puanların tümü bulunmalıdır.</p>
          <table className="mt-2 w-full max-w-xs border-collapse border border-cizgi">
            <caption className="py-1 text-left text-xs text-soluk">KPSSP3 ağırlıkları</caption>
            <thead className="bg-kart-2 text-left">
              <tr><th scope="col" className="etiket border-b border-cizgi px-2 py-1.5">Test</th><th scope="col" className="etiket border-b border-cizgi px-2 py-1.5 text-right">Ağırlık</th></tr>
            </thead>
            <tbody>
              {TESTLER.map((k) => (
                <tr key={k} className="border-b border-cizgi last:border-b-0">
                  <th scope="row" className="px-2 py-1.5 text-left font-normal">{TEST_ADI[k]}</th>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">{ondalik(P3_AGIRLIK[k])}</td>
                </tr>))}
            </tbody>
          </table>
        </li>
        <li>
          <h3 className="font-semibold">4. KPSS puanı</h3>
          <div role="region" aria-label="KPSS puanı formülü" tabIndex={0} className="mt-2 max-w-full overflow-x-auto rounded-md border border-cizgi bg-kart-2 px-3 py-3">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono tabular-nums">
              <span className="whitespace-nowrap">KPSS puanı = 70 +</span>
              <span className="sr-only">(30 × [2 (ASP − X) − S]) bölü ([2 (B − X)] − S)</span>
              <span aria-hidden className="inline-flex flex-col items-center whitespace-nowrap">
                <span className="px-1">30 × [2 (ASP − X) − S]</span>
                <span className="w-full border-t border-current px-1 pt-0.5 text-center">[2 (B − X)] − S</span>
              </span>
            </p>
          </div>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
            <dt className="font-mono font-semibold">ASP</dt><dd>Adayın ağırlıklı standart puanı</dd>
            <dt className="font-mono font-semibold">X</dt><dd>ASP dağılımının ortalaması</dd>
            <dt className="font-mono font-semibold">S</dt><dd>ASP dağılımının standart sapması</dd>
            <dt className="font-mono font-semibold">B</dt><dd>ASP dağılımındaki en yüksek ASP</dd>
          </dl>
          <p className="mt-2">Böylece her puan türü için 100 üzerinden bir puan dağılımı elde edilir.</p>
        </li>
      </ol>
      <p className="mt-4 border-l-[3px] border-bronz bg-bronz-zemin px-3 py-2">
        <strong>Bu sitede neden KPSS puanı tahmin edilmiyor?</strong> {PUAN_TAHMINI_YOK} Testlerin {SINAV_YILI} ortalama ve standart sapmaları yayımlandığı için netinizin standart değerini (z), ağırlıklı değerini ve hangi testin 1 netinin daha değerli olduğunu hesaplıyoruz.
      </p>
      <p className="mt-3 text-xs text-soluk">
        <span className="etiket mr-1">Kaynak</span>{KILAVUZ}, madde 3.10 “Değerlendirme”, s. 22–23 (net, standart puan, ASP, formül ve kısaltmalar); Tablo-2 “KPSS Puan Türleri”, s. 36 (KPSSP3 ağırlıkları). ÖSYM, {SINAV_YILI}-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler, Tablo 2 (test ortalamaları ve standart sapmaları). Ön lisans (KPSSP93) ve ortaöğretim (KPSSP94) bu kılavuzun kapsamında değildir; onların kılavuzu ayrıca hazırlanır (madde 1.4, s. 1). ÖSYM&apos;nin 2026-KPSS Lisans “Değerlendirme İşlemlerine İlişkin Açıklama”sında iptal edilen tek soru Alan Bilgisi oturumundaki Çalışma Ekonomisi ve Endüstri İlişkileri testinin 15. sorusudur; Tablo-2&apos;ye göre KPSSP3 yalnızca Genel Yetenek ve Genel Kültür testlerinden hesaplandığı için bu iptal KPSSP3&apos;ü etkilemez.
      </p>
    </section>
  );
}
export const metadata = pageMeta("KPSS net hesaplama ve puan formülü – Kadro Yolu",
  `KPSS netinizi ve ${SINAV_YILI} ortalamalarına göre yerinizi hesaplayın, hangi testte 1 netin daha değerli olduğunu görün, denemelerinizi kaydedin.`, "/puan-hesapla/");
export default function Sayfa() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 print:max-w-none print:p-0">
      <h1 className="text-3xl font-bold text-lacivert md:text-4xl">KPSS net hesaplama ve puan formülü</h1>
      <p className="mt-2 text-soluk">Genel Yetenek ve Genel Kültür testlerindeki doğru ve yanlış sayılarınızı yazın; netiniz ve ÖSYM&apos;nin {SINAV_YILI} test ortalamalarına göre standart değeriniz anında hesaplanır. Girdiğiniz değerler adres çubuğuna yazılır, bağlantıyı paylaşarak aynı hesabı açabilirsiniz.</p>
      <JsGerekir arac="Net ve puan hesaplayıcı" className="my-4" />
      <NetHesap />
      <NasilHesaplanir />
      <AdSlot yer="sonuc" />
    </div>
  );
}
