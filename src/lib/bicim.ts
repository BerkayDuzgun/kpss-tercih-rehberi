/** Tüm sayı ve puan biçimleri tek yerde: tr-TR, ÖSYM gibi en fazla 5 ondalık */
// Biçimleyiciler bir kez kurulur: toLocaleString her çağrıda yenisini kurar ve ana sayfa hidrasyonunda yüzlerce kez çağrılıyordu (TBT)
const SAYI = new Intl.NumberFormat("tr-TR"), PUAN = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: 5 });
const FARK3 = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: 3 }), FARK5 = PUAN;
export const sayi = (n: number | null | undefined) => (n == null ? "—" : SAYI.format(n));
/** ÖSYM puanları 5 ondalıkla yayımlar; karşılaştırma ile gösterim aynı hassasiyette olsun diye 5 haneye kadar gösterilir */
export const puan = (n: number | null | undefined) => (n == null ? "—" : PUAN.format(n));
/** İki puan farkı: okunurluk için 3 hane, yuvarlanınca sıfır görünecek kadar küçükse 5 hane */
export const fark = (n: number) => (n < 0.001 ? FARK5 : FARK3).format(n);
/** "84,65" veya "84.65" yazımını kabul eder; 50–100 dışı değerleri reddeder */
export function puanOku(s: string): number | null {
  const n = Number(s.trim().replace(",", "."));
  return Number.isFinite(n) && n >= 50 && n <= 100 ? n : null;
}
/** Uzun tarih: 21 Aralık 2026 */
export const tarih = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
/** ÖSYM'nin BÜYÜK HARFLİ adlarını okunur hâle getirir (yalnızca gösterim; arama ve filtre değerleri değişmez):
 *  "DEVLET DEMİRYOLLARI A.Ş GENEL MÜDÜRLÜĞÜ" → "Devlet Demiryolları A.Ş Genel Müdürlüğü" */
const KISALTMA = new Set(["KİT", "TEİAŞ", "MSB", "TBMM", "TC", "PTT", "SGK", "TRT", "AFAD"]);
const BAGLAC = new Set(["VE", "İLE", "VEYA", "İÇİN"]);
const okunurBellek = new Map<string, string>();
/** Aynı ad (il, kurum, unvan) sayfada yüzlerce kez geçer; yerel ayarlı harf dönüşümü pahalı olduğu için sonuç saklanır */
export function okunur(s: string | null | undefined): string {
  if (!s) return s ?? "";
  let v = okunurBellek.get(s);
  if (v === undefined) okunurBellek.set(s, (v = okunurHesapla(s)));
  return v;
}
function okunurHesapla(s: string): string {
  if (s !== s.toLocaleUpperCase("tr-TR")) return s; // zaten karışık yazılmış
  let ilk = true;
  return s.replace(/[\p{L}.]+/gu, (w) => {
    const bas = ilk; ilk = false;
    const parca = w.split(".").filter(Boolean);
    if (w.includes(".") && parca.every((p) => p.length <= 2)) return w; // A.Ş., T.C., M.S.B
    const yalin = w.replace(/\./g, "");
    if (KISALTMA.has(yalin) || /^(I{1,3}|IV|V|VI{1,3}|IX|X)$/.test(yalin)) return w; // kısaltma veya Roma rakamı
    return w.split(".").map((p, i) => {
      if (!p) return p;
      const k = p.toLocaleLowerCase("tr-TR");
      if (!(bas && i === 0) && BAGLAC.has(p)) return k;
      return p.charAt(0) + k.slice(1);
    }).join(".");
  });
}
/** Adres parçası: "TİCARET BAKANLIĞI" → "ticaret-bakanligi" */
const LATIN: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
export const slug = (s: string) =>
  s.toLocaleLowerCase("tr-TR").replace(/[çğıöşüâîû]/g, (c) => LATIN[c]!).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Uzunluk sınırına sığan ilk aday; hiçbiri sığmazsa sonuncusu sözcük sınırından kısaltılır */
export function sigan(sinir: number, ...aday: string[]): string {
  const u = aday.find((a) => a.length <= sinir);
  if (u) return u;
  const s = aday[aday.length - 1]!.slice(0, sinir - 1);
  return `${s.slice(0, s.lastIndexOf(" ")).replace(/[\s,;.(–-]+$/, "")}…`;
}
