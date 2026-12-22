// Kadro robotu: mezun olunan programdan başvurulabilecek kadroları bulan saf mantık.
// Çalışma zamanında hiçbir modül içe aktarılmaz (yalnızca tür), böylece
// `node --test --experimental-strip-types src/lib/robot.test.ts` doğrudan çalışır.
// Hiçbir kodun anlamı elle yazılmaz: program adları, genel kodlar, cinsiyet ve belge
// türleri o dönemin nitelik kodu sözlüğündeki metinlerden türetilir.
import type { Seviye, Sozluk } from "./veri";

/** Robotun ihtiyaç duyduğu kadro alanları (veri.ts'teki Kadro bunu karşılar) */
export interface RobotKadro { donem: string; kod: string; nitelik: string[]; il: string }

/** Öğrenim kodunun ilk hanesi: 4 lisans, 3 ön lisans, 2 ortaöğretim (ÖSYM kod yapısı) */
const ONEK: Record<Seviye, string> = { lisans: "4", onlisans: "3", ortaogretim: "2" };
const rakam = (c: number) => c >= 48 && c <= 57;
/** /^[234]\d{3}$/ ile aynı; robot her kadronun her kodu için çağırdığından karakter denetimi */
export const ogrenimMi = (kod: string) => kod.length === 4 && kod.charCodeAt(0) >= 50 && kod.charCodeAt(0) <= 52 && rakam(kod.charCodeAt(1)) && rakam(kod.charCodeAt(2)) && rakam(kod.charCodeAt(3));

/** veri.ts'teki `sade` ile aynı: Türkçe harf, şapka ve büyük/küçük farkını yok sayar (çalışma zamanı içe aktarımı olmasın diye kopya) */
const sadeBellek = new Map<string, string>();
export const sade = (s: string) => {
  let v = sadeBellek.get(s);
  if (v === undefined) sadeBellek.set(s, (v = s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim()));
  return v;
};
/** Program anahtarı: sade biçim, virgülsüz (adres çubuğunda virgül ayırıcıdır) */
export const anahtar = (ad: string) => sade(ad).replace(/,/g, " ").replace(/\s+/g, " ").trim();

/** Boşluk ve tire yazımını birleştirir: “Elektrik- Elektronik” → “Elektrik-Elektronik” */
function duzelt(s: string) {
  return s.replace(/\s+/g, " ").replace(/(\p{L})-\s+(?=\p{L})/gu, "$1-").replace(/\s+,/g, ",").trim();
}

/** Parantez dışındaki virgül ve noktalı virgüllerden ve “veya/veyahut” bağlacından böler. “ile” bölünmez: veride yalnızca ad içinde geçiyor (“İnternet ile Pazarlama”) */
export function listeyiBol(s: string): string[] {
  const parca: string[] = [];
  let derinlik = 0, bas = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "(") derinlik++;
    else if (c === ")") derinlik = Math.max(0, derinlik - 1);
    else if ((c === "," || c === ";") && derinlik === 0) { parca.push(s.slice(bas, i)); bas = i + 1; }
  }
  parca.push(s.slice(bas));
  return parca.flatMap((p) => p.split(/\s+veya(?:hut)?\s+/iu)).map((p) => p.replace(/^[\s.;]+|[\s.;]+$/g, "")).filter((p) => p.length > 1);
}

/** “Herhangi bir lisans programından / alanından mezun olmak” biçimindeki genel kod metni */
const genelMi = (metin: string) => /^\s*(?:ortaöğretim kurumlarının\s+)?herhangi bir\s/iu.test(metin);

/** Ortaöğretim kaydı: tüm alan (dalları dahil) ya da alanın belirli bir dalı */
interface OgrenimAdi { ad: string; ust?: string }

/** Lisans ve ön lisans metninden program adları: “A, B veya C lisans programlarının birinden mezun olmak.” */
function yuksekogretimAdlari(metin: string): string[] {
  const t = duzelt(metin);
  if (genelMi(t)) return [];
  const m = t.match(/^(.*?)\s+(?:ön\s?lisans|lisans)\s+program/iu) ?? t.match(/^(.*?)\s+program(?:ın|lar)/iu);
  if (!m) return [];
  return listeyiBol(m[1] ?? "").map(duzelt);
}

/** Ortaöğretim metninden alan ve dal adları: “… X Alanı ve Dalları, Y Alanı - Z Dalı veya … mezun olmak.” */
function ortaogretimAdlari(metin: string): OgrenimAdi[] {
  const t = duzelt(metin);
  if (genelMi(t)) return [];
  const m = t.match(/ortaöğretim kurumlarının\s+(.*?)\s+(?:birinden\s+)?mezun\s*olmak/iu);
  if (!m) return [];
  const sonuc: OgrenimAdi[] = [];
  let onceki: string | null = null;
  for (const parca of listeyiBol((m[1] ?? "").replace(/\s+birinden$/iu, ""))) {
    const a = parca.match(/^(.+?)\s+Alan(?:ı|ından|ının|ın)?(?=$|[\s-])(.*)$/iu);
    if (a) {
      const alan = duzelt(a[1] ?? "");
      const kalan = (a[2] ?? "").trim();
      onceki = alan;
      if (!kalan || /^ve\s+dal/iu.test(kalan)) { sonuc.push({ ad: `${alan} Alanı` }); continue; }
      const dal = dalAdi(kalan);
      if (dal) sonuc.push({ ad: `${alan} Alanı - ${dal} Dalı`, ust: `${alan} Alanı` });
      continue;
    }
    if (onceki && /\sdal\S*$/iu.test(parca)) {
      const dal = dalAdi(parca);
      if (dal) sonuc.push({ ad: `${onceki} Alanı - ${dal} Dalı`, ust: `${onceki} Alanı` });
    }
  }
  return sonuc;
}
function dalAdi(s: string): string | null {
  const d = duzelt(s.replace(/^[\s-]+/, "").replace(/^ve\s+/iu, "").replace(/\s+dal(?:ı|ından|ının|ları|larından|larının)?$/iu, ""));
  return d.length > 1 ? d : null;
}

/** Bir öğrenim kodunun metninden program adları (düzeye göre) */
export function programAdlari(metin: string, seviye: Seviye): OgrenimAdi[] {
  return seviye === "ortaogretim" ? ortaogretimAdlari(metin) : yuksekogretimAdlari(metin).map((ad) => ({ ad }));
}

export interface ProgramKaydi { anahtar: string; ad: string; kodlar: string[] }
/** Program anahtarı → kayıt (o dönem ve düzey için) */
type ProgramIndeksi = Map<string, ProgramKaydi>;

const indeksBellek = new WeakMap<Sozluk, Map<string, ProgramIndeksi>>();
/**
 * Dönem ve düzey için program → öğrenim kodları dizini. Ortaöğretimde bir dalı seçen,
 * o alanın “Alanı ve Dalları” kodlarını da karşılar (dal kaydına üst alanın kodları eklenir).
 */
export function programIndeksi(sozluk: Sozluk, donem: string, seviye: Seviye): ProgramIndeksi {
  let b = indeksBellek.get(sozluk);
  if (!b) indeksBellek.set(sozluk, (b = new Map()));
  const bk = `${donem}|${seviye}`;
  const hazir = b.get(bk);
  if (hazir) return hazir;
  const ix: ProgramIndeksi = new Map();
  const ustler = new Map<string, string>();
  for (const [kod, metin] of Object.entries(sozluk[donem] ?? {})) {
    if (!ogrenimMi(kod) || kod[0] !== ONEK[seviye]) continue;
    for (const { ad, ust } of programAdlari(metin, seviye)) {
      const a = anahtar(ad);
      if (!a) continue;
      const k = ix.get(a) ?? { anahtar: a, ad, kodlar: [] };
      if (!k.kodlar.includes(kod)) k.kodlar.push(kod);
      ix.set(a, k);
      if (ust) ustler.set(a, anahtar(ust));
    }
  }
  for (const [a, u] of ustler) {
    const ustKayit = ix.get(u), k = ix.get(a)!;
    if (ustKayit) for (const kod of ustKayit.kodlar) if (!k.kodlar.includes(kod)) k.kodlar.push(kod);
  }
  for (const k of ix.values()) k.kodlar.sort();
  b.set(bk, ix);
  return ix;
}

/** Düzeyin genel kodu (“herhangi bir … mezun olmak”), sözlük metninden bulunur */
const genelBellek = new WeakMap<Sozluk, Map<string, string | null>>();
export function genelKod(sozluk: Sozluk, donem: string, seviye: Seviye): string | null {
  let b = genelBellek.get(sozluk);
  if (!b) genelBellek.set(sozluk, (b = new Map()));
  const bk = `${donem}|${seviye}`;
  if (b.has(bk)) return b.get(bk) ?? null;
  let bulunan: string | null = null;
  for (const [kod, metin] of Object.entries(sozluk[donem] ?? {})) if (ogrenimMi(kod) && kod[0] === ONEK[seviye] && genelMi(metin)) { bulunan = kod; break; }
  b.set(bk, bulunan);
  return bulunan;
}

/** Ayrıştırma kapsamı: genel kod dışındaki öğrenim kodlarından kaçı en az bir program adı veriyor */
export function ayristirmaKapsami(sozluk: Sozluk, donem: string, seviye: Seviye) {
  let toplam = 0, basarili = 0;
  const basarisiz: { kod: string; metin: string }[] = [];
  for (const [kod, metin] of Object.entries(sozluk[donem] ?? {})) {
    if (!ogrenimMi(kod) || kod[0] !== ONEK[seviye] || genelMi(metin)) continue;
    toplam++;
    if (programAdlari(metin, seviye).length) basarili++; else basarisiz.push({ kod, metin });
  }
  return { toplam, basarili, basarisiz };
}

/* ---------- Şartlar ---------- */

type SartTuru = "cinsiyet" | "bilgi" | "yds" | "belge" | "ozel" | "diger";
export interface Sart { kod: string; tur: SartTuru; cinsiyet?: "erkek" | "kadin"; metin: string }
/** Şart kodunun türü yalnızca metinden anlaşılır */
const sartBellek = new Map<string, Sart>();
/** Sonuç yalnızca kod ve metne bağlı; robot her kadro için çağırdığından saklanır (dönen nesne değiştirilmez) */
export function sartTuru(kod: string, metin: string | undefined): Sart {
  const a = `${kod}\u0000${metin ?? ""}`;
  let s = sartBellek.get(a);
  if (!s) sartBellek.set(a, (s = sartTuruHesapla(kod, metin)));
  return s;
}
function sartTuruHesapla(kod: string, metin: string | undefined): Sart {
  const t = (metin ?? "").trim();
  const c = t.match(/cinsiyeti\s+(erkek|kadın)/iu);
  if (c) return { kod, tur: "cinsiyet", cinsiyet: (c[1] ?? "").toLocaleLowerCase("tr") === "erkek" ? "erkek" : "kadin", metin: t };
  if (/^bakınız/iu.test(t)) return { kod, tur: "ozel", metin: t };
  if (/\bYDS\b/.test(t)) return { kod, tur: "yds", metin: t };
  // Yükümlülük bildirmeyen (‑mak/‑mek ile bitmeyen) cümleler bilgi notudur: “… vardiya sistemi uygulanmaktadır.”
  // veri.ts bilgiNotu ile aynı kural (bu dosya node testinde tek başına yüklendiği için içe aktarılmaz)
  if (t && !/m[ae]k\.?$/u.test(t)) return { kod, tur: "bilgi", metin: t };
  if (/belge|sertifika|ruhsat|kimlik kart|brövesi|brovesi|ehliyet|lisansına sahip|diploma/iu.test(t)) return { kod, tur: "belge", metin: t };
  return { kod, tur: "diger", metin: t };
}

/* ---------- Uygunluk ---------- */

export interface Profil {
  seviye: Seviye;
  /** Seçilen program anahtarları (anahtar()) */
  programlar: string[];
  genelKabul: boolean;
  cinsiyet: "erkek" | "kadin" | null;
  /** Adayın karşıladığını onayladığı şart kodları */
  belgeler: string[];
  il: string[];
}
export type Durum = "uygun" | "sartli" | "uygun-degil";
interface Uygunluk {
  durum: Durum;
  /** Seçilen programlarla eşleşen öğrenim kodları (genel kod dahil) */
  eslesen: string[];
  /** Kadroda öğrenim kodu hiç yoksa true (öğrenim şartı özel şart metnindedir) */
  ogrenimBelirsiz: boolean;
  /** Karşılanan şartlar (cinsiyet profil ile, diğerleri onayla) */
  karsilanan: Sart[];
  /** Doğrulanması gereken şartlar */
  onaysiz: Sart[];
  /** Yükümlülük içermeyen bilgi notları */
  bilgi: Sart[];
  /** Uygun değilse nedeni */
  neden?: "ogrenim" | "cinsiyet" | "il";
}

/** Seçilen programların o dönemdeki öğrenim kodları */
export function programKodlari(sozluk: Sozluk, donem: string, seviye: Seviye, programlar: string[]): Set<string> {
  const ix = programIndeksi(sozluk, donem, seviye), s = new Set<string>();
  for (const p of programlar) for (const k of ix.get(p)?.kodlar ?? []) s.add(k);
  return s;
}

/**
 * Bir kadronun profile uygunluğu.
 * - Öğrenim kodları VEYA: biri seçilen programların kodlarındaysa ya da genelKabul ve düzeyin genel kodu varsa uygundur.
 * - Öğrenim kodu olmayan kadro (veride 2 satır; şart “Bakınız: Başvurma Özel Şartları” metninde) “şartlı” sayılır.
 * - Diğer kodlar VE: cinsiyet profilden çözülür; bilgi notları şart sayılmaz; kalanlar onaylanmadıkça “doğrulanacak” olur.
 */
export function uygunluk(k: RobotKadro, p: Profil, sozluk: Sozluk): Uygunluk {
  const soz = sozluk[k.donem] ?? {};
  const ogrenim = k.nitelik.filter(ogrenimMi), sartKod = k.nitelik.filter((n) => !ogrenimMi(n));
  const kodlar = programKodlari(sozluk, k.donem, p.seviye, p.programlar);
  const genel = p.genelKabul ? genelKod(sozluk, k.donem, p.seviye) : null;
  const eslesen = ogrenim.filter((n) => kodlar.has(n) || n === genel);
  const ogrenimBelirsiz = ogrenim.length === 0;
  const sonuc: Uygunluk = { durum: "uygun", eslesen, ogrenimBelirsiz, karsilanan: [], onaysiz: [], bilgi: [] };
  if (p.il.length && !p.il.includes(k.il)) return { ...sonuc, durum: "uygun-degil", neden: "il" };
  if (!ogrenimBelirsiz && !eslesen.length) return { ...sonuc, durum: "uygun-degil", neden: "ogrenim" };
  for (const n of sartKod) {
    const s = sartTuru(n, soz[n]);
    if (s.tur === "cinsiyet") {
      if (p.cinsiyet === null) sonuc.onaysiz.push(s);
      else if (p.cinsiyet === s.cinsiyet) sonuc.karsilanan.push(s);
      else return { ...sonuc, durum: "uygun-degil", neden: "cinsiyet" };
    } else if (s.tur === "bilgi") sonuc.bilgi.push(s);
    else if (p.belgeler.includes(n)) sonuc.karsilanan.push(s);
    else sonuc.onaysiz.push(s);
  }
  if (sonuc.onaysiz.length || ogrenimBelirsiz) sonuc.durum = "sartli";
  return sonuc;
}

export interface RobotSatiri<K extends RobotKadro> { k: K; u: Uygunluk }
/** Kadroları sınıflandırır; uygun olmayanlar dışarıda kalır */
export function robot<K extends RobotKadro>(kadrolar: K[], p: Profil, sozluk: Sozluk) {
  const uygun: RobotSatiri<K>[] = [], sartli: RobotSatiri<K>[] = [];
  for (const k of kadrolar) {
    const u = uygunluk(k, p, sozluk);
    if (u.durum === "uygun") uygun.push({ k, u });
    else if (u.durum === "sartli") sartli.push({ k, u });
  }
  return { uygun, sartli };
}

/** Belge listesi: öğrenim ve il bakımından uygun (cinsiyeti çelişmeyen) kadrolarda geçen, cinsiyet ve bilgi notu dışındaki şartlar, sıklığa göre */
export function belgeSayimi(kadrolar: RobotKadro[], p: Profil, sozluk: Sozluk): (Sart & { sayi: number })[] {
  const say = new Map<string, Sart & { sayi: number }>();
  const tumOnayli = { ...p, belgeler: [] };
  for (const k of kadrolar) {
    const u = uygunluk(k, tumOnayli, sozluk);
    if (u.durum === "uygun-degil") continue;
    for (const s of u.onaysiz) {
      if (s.tur === "cinsiyet") continue;
      const v = say.get(s.kod) ?? { ...s, sayi: 0 };
      v.sayi++;
      say.set(s.kod, v);
    }
  }
  return [...say.values()].sort((a, b) => b.sayi - a.sayi || a.kod.localeCompare(b.kod));
}

/**
 * Puana göre sıralama: puan varsa önce tabanı puanın altında kalanlar (tabana en yakın, yani en yüksek taban önce),
 * sonra tabanı puanın üstünde kalanlar (en yakın önce), en sonda tabanı olmayanlar. Puan yoksa taban azalan.
 */
export function puanaGoreSirala<T>(l: T[], taban: (x: T) => number | null, puan: number | null): T[] {
  const sinif = (t: number | null) => (t === null ? 2 : puan === null || puan >= t ? 0 : 1);
  return [...l].sort((a, b) => {
    const ta = taban(a), tb = taban(b), sa = sinif(ta), sb = sinif(tb);
    if (sa !== sb) return sa - sb;
    if (ta === null || tb === null) return 0;
    return sa === 1 ? ta - tb : tb - ta;
  });
}
