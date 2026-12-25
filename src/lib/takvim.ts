/**
 * Sınav takvimi: ÖSYM sınav takviminden alınan tarihler (veri dosyası) ve "sıradaki adım" hesabı.
 * Tarih biçimi: "YYYY-MM-DD" ya da saatli "YYYY-MM-DDTHH:MM" (Türkiye saati). Karşılaştırmalar metin olarak yapılır;
 * bu yüzden bütün değerler aynı biçimde ve Türkiye saatinde tutulur.
 */

export type Oturum = { ad: string; basvuru: [string, string]; gecBasvuru: [string, string]; sinav: string; sonuc: string };
export type TakvimVerisi = { kaynak: { ad: string; url: string; dosya: string; okundu: string }; sinav: string; yil: string; oturumlar: Oturum[] };

export type AdimTuru = "basvuru" | "gecBasvuru" | "sinav" | "sonuc";
/** Takvimde tek satır: aynı tarihli adımlar (ör. üç oturumun ortak başvurusu) birleştirilir */
export type Adim = { tur: AdimTuru; bas: string; bit: string; oturumlar: string[] };

export const TUR_AD: Record<AdimTuru, string> = { basvuru: "Başvuru", gecBasvuru: "Geç başvuru", sinav: "Sınav", sonuc: "Sonuç" };
const TUR_SIRA: AdimTuru[] = ["basvuru", "gecBasvuru", "sinav", "sonuc"];

export function adimlar(oturumlar: Oturum[]): Adim[] {
  const m = new Map<string, Adim>();
  for (const o of oturumlar) {
    const parca: [AdimTuru, string, string][] = [["basvuru", ...o.basvuru], ["gecBasvuru", ...o.gecBasvuru], ["sinav", o.sinav, o.sinav], ["sonuc", o.sonuc, o.sonuc]];
    for (const [tur, bas, bit] of parca) {
      const k = `${tur}|${bas}|${bit}`;
      const a = m.get(k);
      if (a) a.oturumlar.push(o.ad); else m.set(k, { tur, bas, bit, oturumlar: [o.ad] });
    }
  }
  return [...m.values()].sort((a, b) => a.bas.localeCompare(b.bas) || TUR_SIRA.indexOf(a.tur) - TUR_SIRA.indexOf(b.tur));
}

/** Saatsiz başlangıç günün başı, saatsiz bitiş günün sonu sayılır */
const basi = (s: string) => (s.length === 10 ? `${s}T00:00` : s);
const sonu = (s: string) => (s.length === 10 ? `${s}T23:59` : s);

export type Durum = "gecti" | "suruyor" | "bekliyor";
export function durum(a: Adim, simdi: string): Durum {
  return simdi < basi(a.bas) ? "bekliyor" : simdi > sonu(a.bit) ? "gecti" : "suruyor";
}

/** Süren ilk adım; yoksa başlamamış ilk adım; hepsi geçtiyse null */
export function siradaki(liste: Adim[], simdi: string): { adim: Adim; durum: "suruyor" | "bekliyor" } | null {
  const s = liste.find((a) => durum(a, simdi) === "suruyor");
  if (s) return { adim: s, durum: "suruyor" };
  const b = liste.find((a) => durum(a, simdi) === "bekliyor");
  return b ? { adim: b, durum: "bekliyor" } : null;
}

/** Şu an, Türkiye saatiyle "YYYY-MM-DDTHH:MM" */
export function turkiyeSimdi(d = new Date()): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** İki günün takvim farkı (saat dikkate alınmaz) */
export function gunFarki(simdi: string, hedef: string): number {
  const g = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return Math.round((g(hedef) - g(simdi)) / 86_400_000);
}

const GUN = new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric", weekday: "long" });
const GUN_KISA = new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
const utc = (s: string) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)));
/** "12 Eylül 2027 Pazar" (saat varsa ", saat 10.00" eklenir) */
export function gunYaz(s: string, haftaGunu = true): string {
  const t = (haftaGunu ? GUN : GUN_KISA).format(utc(s));
  return s.length > 10 ? `${t}, saat ${s.slice(11, 13)}.${s.slice(14, 16)}` : t;
}
/** Adımın tarih aralığı: tek gün, gün aralığı ya da saatli aralık */
export function aralikYaz(a: Adim): string {
  if (a.bas === a.bit) return gunYaz(a.bas);
  if (a.bas.slice(0, 10) === a.bit.slice(0, 10)) return `${gunYaz(a.bas)} – ${a.bit.slice(11, 13)}.${a.bit.slice(14, 16)}`;
  return `${gunYaz(a.bas)} – ${gunYaz(a.bit)}`;
}
