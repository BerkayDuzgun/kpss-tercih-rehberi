// Yalnızca derlemede çalışır: kurum, unvan ve nitelik kodu açılış sayfalarının verisi public/data'dan okunur.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { puan, sayi, sigan, slug } from "./bicim";
import { ACIK, GECMIS, SEVIYE, SEVIYELER, SONUC, kadroKur, ogrenimKodu, okunur, type GecmisHam, type Ham, type Kadro, type Seviye, type Sozluk } from "./veri";

const oku = <T,>(ad: string) => JSON.parse(readFileSync(join(process.cwd(), "public/data", `${ad}.json`), "utf8")) as T;
export const sozluk = oku<Sozluk>("nitelik_kodlari");
export type Gecmis = GecmisHam & { seviye: Seviye };
const kadroListesi: Kadro[] = [], gecmisListesi: Gecmis[] = [];
for (const s of SEVIYELER) {
  const onceki = oku<GecmisHam[]>(`onceki_${s}`);
  kadroListesi.push(...kadroKur(s, oku<Ham[]>(s), sozluk, onceki));
  gecmisListesi.push(...onceki.map((g) => ({ ...g, seviye: s })));
}
/** Tüm veri dosyalarının ortak içerik özeti: <html data-veri> ile sayfaya yazılır, veri adreslerine ?v= olarak eklenir (bkz. veri.ts veriAdresi, sw.js) */
export const VERI_SURUMU = (() => {
  const d = join(process.cwd(), "public/data"), h = createHash("sha256");
  for (const f of readdirSync(d).sort()) h.update(f).update(readFileSync(join(d, f)));
  return h.digest("hex").slice(0, 12);
})();
/** Verinin arşive son eklendiği gün (site haritasındaki lastmod) */
export const VERI_TARIHI = (JSON.parse(readFileSync(join(process.cwd(), "data/raw/manifest.json"), "utf8")) as { downloaded: string }[])
  .map((x) => x.downloaded.slice(0, 10)).sort().at(-1)!;

export interface Grup { slug: string; ad: string; acik: Kadro[]; sonuc: Kadro[]; onceki: Gecmis[] }
const bos = (slug: string, ad: string): Grup => ({ slug, ad, acik: [], sonuc: [], onceki: [] });
function grupla(alan: "kurum" | "unvan" | "il"): Map<string, Grup> {
  const m = new Map<string, Grup>();
  const al = (ad: string) => {
    const s = slug(ad), g = m.get(s) ?? bos(s, okunur(ad));
    m.set(s, g);
    return g;
  };
  for (const k of kadroListesi) al(k[alan])[k.donem === ACIK ? "acik" : "sonuc"].push(k);
  for (const g of gecmisListesi) al(g[alan]).onceki.push(g);
  return new Map([...m].sort(([, a], [, b]) => a.ad.localeCompare(b.ad, "tr")));
}
export const kurumlar = grupla("kurum"), unvanlar = grupla("unvan");
/** İnce sayfa ölçütü: üç dönemde (2026/2 açık, 2026/1 ve 2025/2 sonuç) toplam INCE_ESIK kadro kaydından azı olan kurum ve unvan
 *  sayfası açık kalır ama noindex olur ve site haritasına girmez. Nitelik kodu sayfaları ölçüt dışı: ana içerikleri kodun resmî metnidir */
export const INCE_ESIK = 3;
export const ince = (g: Grup) => g.acik.length + g.sonuc.length + g.onceki.length < INCE_ESIK;
/** İl sayfası yalnızca açık dönemde en az IL_ESIK kadro kodu olan illere açılır (ince içerik olmasın) */
export const IL_ESIK = 15;
export const iller = new Map([...grupla("il")].filter(([, g]) => g.acik.length >= IL_ESIK));
export const ilSayisi = new Set(kadroListesi.filter((k) => k.donem === ACIK).map((k) => k.il)).size;

const yalin = (t: string | undefined) => (t ?? "").replace(/\s+/g, "").replace(/\.$/, "");
/** Kodun dönem dönem resmî metni; art arda aynı olanlar birleştirilir (yeniden eskiye) */
export function kodMetinleri(kod: string): { donemler: string[]; metin: string }[] {
  const l: { donemler: string[]; metin: string }[] = [];
  for (const d of [ACIK, SONUC, GECMIS]) {
    const t = sozluk[d]?.[kod];
    if (!t) continue;
    const e = l.find((x) => yalin(x.metin) === yalin(t));
    if (e) e.donemler.push(d); else l.push({ donemler: [d], metin: t });
  }
  return l;
}
/** Yalnızca bir kadroda gerçekten kullanılmış ve resmî metni bilinen kodlar sayfa alır. Anlamı en yeni metinden farklı olan dönemin kadroları gruba girmez */
export const kodlar: Map<string, Grup> = (() => {
  const m = new Map<string, Grup>();
  const ekle = (r: Kadro | Gecmis, yer: "acik" | "sonuc" | "onceki") => {
    for (const n of new Set(r.nitelik ?? [])) {
      const son = kodMetinleri(n)[0];
      if (!son) continue;
      const ayni = son.donemler.includes(r.donem);
      const g = m.get(n) ?? bos(n, n);
      if (ayni) (g[yer] as (Kadro | Gecmis)[]).push(r);
      if (ayni) m.set(n, g);
    }
  };
  for (const k of kadroListesi) ekle(k, k.donem === ACIK ? "acik" : "sonuc");
  for (const g of gecmisListesi) ekle(g, "onceki");
  return new Map([...m].sort(([a], [b]) => a.localeCompare(b)));
})();

const topla = <T,>(l: T[], f: (x: T) => number) => l.reduce((a, x) => a + f(x), 0);
const enAz = (l: { min: number | null }[]) => l.reduce<number | null>((a, x) => (x.min === null ? a : a === null ? x.min : Math.min(a, x.min)), null);
const enCok = (l: { max: number | null }[]) => l.reduce<number | null>((a, x) => (x.max === null ? a : a === null ? x.max : Math.max(a, x.max)), null);

export interface DonemOzeti { donem: string; seviye: Seviye; kod: number; kontenjan: number; yerlesen: number; min: number | null; max: number | null }
export function donemOzetleri(g: Grup): DonemOzeti[] {
  const l: DonemOzeti[] = [];
  for (const s of SEVIYELER) {
    const a = g.sonuc.filter((x) => x.seviye === s), b = g.onceki.filter((x) => x.seviye === s);
    if (a.length) l.push({ donem: SONUC, seviye: s, kod: a.length, kontenjan: topla(a, (x) => x.adet), yerlesen: topla(a, (x) => x.yer ?? 0), min: enAz(a), max: enCok(a) });
    if (b.length) l.push({ donem: GECMIS, seviye: s, kod: b.length, kontenjan: topla(b, (x) => x.kont), yerlesen: topla(b, (x) => x.yer), min: enAz(b), max: enCok(b) });
  }
  return l;
}
export const kadroSayisi = (g: Grup) => topla(g.acik, (x) => x.adet);

/** Gerçek sayılardan özet cümleler */
export function ozet(g: Grup, konu: string): string[] {
  const c: string[] = [];
  if (g.acik.length) {
    const dz = SEVIYELER.map((s) => [s, topla(g.acik.filter((x) => x.seviye === s), (x) => x.adet)] as const).filter(([, n]) => n > 0);
    const il = new Set(g.acik.map((x) => x.il)).size;
    c.push(`KPSS-2026/2 tercih döneminde ${konu} ${sayi(g.acik.length)} kadro kodunda toplam ${sayi(kadroSayisi(g))} kadro ilan edildi${dz.length > 1 ? ` (${dz.map(([s, n]) => `${SEVIYE[s].ad.toLocaleLowerCase("tr-TR")} ${sayi(n)}`).join(", ")})` : `; tamamı ${SEVIYE[dz[0]![0]].ad.toLocaleLowerCase("tr-TR")} düzeyinde`}${il > 1 ? `. Kadrolar ${il} ilde yer alıyor` : ""}.`);
  } else c.push(`KPSS-2026/2 tercih döneminde ${konu} kadro ilan edilmedi; aşağıda önceki dönemlerin sonuçları yer alıyor.`);
  const o = donemOzetleri(g), sonDonem = o.some((x) => x.donem === SONUC && x.min !== null) ? SONUC : GECMIS;
  const p = o.filter((x) => x.donem === sonDonem && x.min !== null);
  const once = (x: DonemOzeti) => sonDonem === SONUC ? o.find((y) => y.donem === GECMIS && y.seviye === x.seviye && y.min !== null) : undefined;
  if (p.length) c.push(`KPSS-${sonDonem.replace("-", "/")} yerleştirmesinde en düşük puan ${p.map((x) => `${SEVIYE[x.seviye].ad.toLocaleLowerCase("tr-TR")} düzeyinde ${puan(x.min)}${once(x) ? ` (2025/2'de ${puan(once(x)!.min)})` : ""}`).join(", ")} oldu.`);
  return c;
}

/** Açıklama etiketi: en çok 155 karakter */
export function aciklama(g: Grup, konu: string): string {
  const o = donemOzetleri(g), son = o.find((x) => x.donem === SONUC && x.min !== null) ?? o.find((x) => x.min !== null);
  const taban = son ? ` ${son.donem.replace("-", "/")} ${SEVIYE[son.seviye].ad.toLocaleLowerCase("tr-TR")} tabanı ${puan(son.min)}.` : "";
  const acik = g.acik.length ? `2026/2'de ${sayi(kadroSayisi(g))} açık kadro.` : "2026/2'de açık kadro yok.";
  return sigan(155, `${konu}: ${acik}${taban} İl, nitelik kodu ve önceki dönem puanlarını karşılaştırın.`, `${konu}: ${acik}${taban} İl ve nitelik kodlarıyla.`, `${konu}: ${acik}${taban}`, `${acik}${taban} ${konu}`);
}

const say = <K,>(l: K[]) => [...l.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<K, number>())].sort((a, b) => b[1] - a[1]);
export interface Bag { href: string; ad: string; n?: number }
const hepsi = (g: Grup) => [...g.acik, ...g.sonuc, ...g.onceki];
/** İlgili sayfalar: önce açık dönemde en çok geçenler, açık kadro yoksa önceki dönemlerdekiler */
export function ilgili(g: Grup, alan: "kurum" | "unvan" | "il", sinir: number): Bag[] {
  const kaynak = g.acik.length ? g.acik : hepsi(g), m = alan === "kurum" ? kurumlar : alan === "unvan" ? unvanlar : iller;
  return say(kaynak.map((x) => slug(x[alan]))).filter(([s]) => m.has(s)).slice(0, sinir).map(([s, n]) => ({ href: `/${alan}/${s}/`, ad: m.get(s)!.ad, n }));
}
export function ilgiliKodlar(g: Grup, sinir: number): (Bag & { kod: string })[] {
  const kaynak = g.acik.length ? g.acik : hepsi(g);
  return say(kaynak.flatMap((x) => [...new Set(x.nitelik ?? [])])).filter(([n]) => kodlar.has(n) && n !== g.slug).slice(0, sinir)
    .map(([n, a]) => ({ kod: n, href: `/nitelik/${n}/`, ad: kodMetinleri(n)[0]!.metin, n: a }));
}
/** Aynı unvanlarda kadro açan başka kurumlar */
export function benzerKurumlar(g: Grup, sinir: number): Bag[] {
  const u = new Set(hepsi(g).map((x) => slug(x.unvan)));
  return [...kurumlar.values()].filter((x) => x.slug !== g.slug && x.acik.length)
    .map((x) => ({ x, n: new Set(x.acik.map((k) => slug(k.unvan)).filter((k) => u.has(k))).size })).filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || b.x.acik.length - a.x.acik.length).slice(0, sinir).map(({ x }) => ({ href: `/kurum/${x.slug}/`, ad: x.ad }));
}
/** Öğrenim kodunun düzeyi (4xxx lisans, 3xxx ön lisans, 2xxx ortaöğretim) */
export const kodSeviyesi = (kod: string): Seviye | null => (!ogrenimKodu(kod) ? null : kod[0] === "4" ? "lisans" : kod[0] === "3" ? "onlisans" : "ortaogretim");
export const kullananKadro = (s: Seviye, kod: string) => kadroListesi.filter((k) => k.seviye === s && k.donem === ACIK && k.nitelik.includes(kod)).length;
