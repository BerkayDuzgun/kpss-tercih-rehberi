/** Tüm sayı ve puan biçimleri tek yerde: tr-TR, ÖSYM gibi en fazla 5 ondalık */
export const sayi = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("tr-TR"));
/** ÖSYM puanları 5 ondalıkla yayımlar; karşılaştırma ile gösterim aynı hassasiyette olsun diye 5 haneye kadar gösterilir */
export const puan = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: 5 });
/** İki puan farkı: okunurluk için 3 hane, yuvarlanınca sıfır görünecek kadar küçükse 5 hane */
export const fark = (n: number) =>
  n.toLocaleString("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: n < 0.001 ? 5 : 3 });
/** "84,65" veya "84.65" yazımını kabul eder; 50–100 dışı değerleri reddeder */
export function puanOku(s: string): number | null {
  const n = Number(s.trim().replace(",", "."));
  return Number.isFinite(n) && n >= 50 && n <= 100 ? n : null;
}
/** Uzun tarih: 21 Aralık 2026 */
export const tarih = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
