#!/usr/bin/env node
// JSON-LD denetimi: build çıktısındaki (out/**/*.html) bütün application/ld+json bloklarını denetler.
// Kullanım: node scripts/jsonld-denetim.mjs [out-klasörü]   (varsayılan: out)
// Yalnız okur; klasörde hiçbir şeyi değiştirmez. Hata varsa çıkış kodu 1.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep, basename } from "node:path";

const kok = process.argv[2] || "out";
try {
  if (!statSync(kok).isDirectory()) throw new Error();
} catch {
  console.error(`Klasör bulunamadı: ${kok}`);
  process.exit(2);
}

// ---------- yardımcılar ----------
function htmlDosyalari(dizin) {
  const sonuc = [];
  for (const ad of readdirSync(dizin, { withFileTypes: true })) {
    const yol = join(dizin, ad.name);
    if (ad.isDirectory()) sonuc.push(...htmlDosyalari(yol));
    else if (ad.isFile() && ad.name.endsWith(".html")) sonuc.push(yol);
  }
  return sonuc;
}

const ADLI = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#x27": "'", "#39": "'" };
function varlikCoz(s) {
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (m, k) => {
    if (k[0] === "#") {
      const n = k[1] === "x" || k[1] === "X" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
      try { return String.fromCodePoint(n); } catch { return m; }
    }
    return k in ADLI ? ADLI[k] : m;
  });
}

function bosluk(s) {
  return s.replace(/[\s\u00A0\u200B]+/g, " ").trim();
}

// Satır içi etiketler boşluksuz silinir (aksi hâlde "<strong>x</strong>." → "x ." gibi yapay boşluk oluşur);
// diğer etiketler boşlukla değiştirilir.
const SATIR_ICI = new Set("a abbr b bdi bdo cite code data dfn em i kbd mark q s samp small span strong sub sup time u var wbr".split(" "));
function gorunenMetin(html) {
  let s = html;
  const govde = s.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  if (govde) s = govde[1];
  s = s.replace(/<!--[\s\S]*?-->/g, ""); // React metin ayırıcıları (<!-- -->) boşluk değildir
  s = s.replace(/<(script|style|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ");
  s = s.replace(/self\.__next_f[\s\S]*?(?=<|$)/g, " "); // güvenlik için (normalde script içinde)
  s = s.replace(/<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g, (_, ad) => (SATIR_ICI.has(ad.toLowerCase()) ? "" : " "));
  return bosluk(varlikCoz(s));
}
function jsonMetinNormal(s) {
  // JSON tarafında da aynı işlem: olası etiketler ve varlıklar
  return bosluk(varlikCoz(String(s).replace(/<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g, (_, ad) => (SATIR_ICI.has(ad.toLowerCase()) ? "" : " "))));
}

function nitelikler(etiket) {
  const n = {};
  for (const m of etiket.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    n[m[1].toLowerCase()] = varlikCoz(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return n;
}

function canonicalBul(html) {
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const n = nitelikler(m[0].slice(5));
    if ((n.rel || "").toLowerCase().split(/\s+/).includes("canonical")) return n.href || null;
  }
  return null;
}

function urlCoz(s) {
  try { return new URL(s); } catch { return null; }
}

function turler(dugum) {
  const t = dugum && dugum["@type"];
  return Array.isArray(t) ? t : t ? [t] : [];
}

function gez(deger, fn, yol = "$") {
  if (Array.isArray(deger)) deger.forEach((v, i) => gez(v, fn, `${yol}[${i}]`));
  else if (deger && typeof deger === "object") {
    fn(deger, yol);
    for (const [k, v] of Object.entries(deger)) gez(v, fn, `${yol}.${k}`);
  }
}

function ortakOnek(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}
function kirp(s, bas, uz = 60) {
  return JSON.stringify(s.slice(Math.max(0, bas), bas + uz));
}

// Sayfanın kendisini anlatan türler (url alanı canonical olmalı)
const SAYFA_TURLERI = new Set([
  "WebPage", "CollectionPage", "AboutPage", "ContactPage", "FAQPage", "QAPage", "ItemPage", "SearchResultsPage",
  "ProfilePage", "MedicalWebPage", "ItemList", "Dataset", "Article", "NewsArticle", "BlogPosting", "TechArticle",
  "Report", "ScholarlyArticle", "HowTo",
]);
const SERBEST_TURLER = new Set(["Organization", "WebSite", "EducationalOrganization", "GovernmentOrganization"]);
const SCHEMA = "https://schema.org";

// ---------- denetim ----------
const dosyalar = htmlDosyalari(kok).sort();
const sayac = { sayfa: 0, blokluSayfa: 0, blok: 0, hataliSayfa: 0, hata: 0, uyari: 0 };
const turSayisi = {};
const kuralSayisi = {}; // kural -> { hata, sayfalar:Set }
const cikti = [];

function kaydet(liste, kural, mesaj, tur = "HATA") {
  liste.push({ kural, mesaj, tur });
  const k = (kuralSayisi[kural] ||= { hata: 0, uyari: 0, sayfalar: new Set(), ornek: null });
  if (tur === "HATA") k.hata++; else k.uyari++;
}

for (const dosya of dosyalar) {
  sayac.sayfa++;
  const rel = relative(kok, dosya).split(sep).join("/");
  const html = readFileSync(dosya, "utf8");
  const bulgular = [];
  const bloklar = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const n = nitelikler(m[1]);
    if ((n.type || "").trim().toLowerCase() === "application/ld+json") bloklar.push(m[2]);
  }
  if (bloklar.length === 0) continue;
  sayac.blokluSayfa++;
  sayac.blok += bloklar.length;

  const bulunamadi = /(^|\/)(404(\.html|\/index\.html)|_not-found\/)/.test(rel) || rel === "404.html";
  const canonical = canonicalBul(html);
  const canUrl = canonical ? urlCoz(canonical) : null;
  if (!canonical && !bulunamadi) kaydet(bulgular, "canonical", "Sayfada <link rel=\"canonical\"> yok; URL denetimleri atlandı", "UYARI");
  else if (canonical && !canUrl) kaydet(bulgular, "canonical", `Canonical mutlak URL değil: ${canonical}`);
  const siteKoku = canUrl ? canUrl.origin + "/" : null;
  let gorunen = null;

  bloklar.forEach((ham, bi) => {
    const b = `blok ${bi + 1}`;
    let veri;
    try {
      veri = JSON.parse(ham);
    } catch (e) {
      kaydet(bulgular, "1-json", `${b}: JSON.parse başarısız: ${e.message}`);
      return;
    }

    // 2. @context
    const kokler = Array.isArray(veri) ? veri : [veri];
    const ustDugumler = []; // [dugum, yol]
    kokler.forEach((k, ki) => {
      const ky = Array.isArray(veri) ? `$[${ki}]` : "$";
      if (!k || typeof k !== "object") {
        kaydet(bulgular, "2-context", `${b} ${ky}: kök öğe nesne değil`);
        return;
      }
      if (k["@context"] !== SCHEMA) kaydet(bulgular, "2-context", `${b} ${ky}: @context ${JSON.stringify(k["@context"])} (beklenen "${SCHEMA}")`);
      if (Array.isArray(k["@graph"])) {
        k["@graph"].forEach((g, gi) => {
          if (g && typeof g === "object" && "@context" in g && g["@context"] !== SCHEMA)
            kaydet(bulgular, "2-context", `${b} ${ky}.@graph[${gi}]: @context ${JSON.stringify(g["@context"])}`);
          ustDugumler.push([g, `${ky}.@graph[${gi}]`]);
        });
        if (turler(k).length) ustDugumler.push([k, ky]);
      } else ustDugumler.push([k, ky]);
    });

    // tür sayıları + 5 (yasaklı) + 7 (Event) + 3 (Breadcrumb) + 6 (FAQ) — iç içe düğümler dahil
    gez(veri, (d, yol) => {
      const tl = turler(d);
      for (const t of tl) turSayisi[t] = (turSayisi[t] || 0) + 1;
      for (const k of ["aggregateRating", "review", "reviews"])
        if (k in d) kaydet(bulgular, "5-puan/yorum", `${b} ${yol}: yasaklı alan "${k}"`);
      for (const t of tl)
        if (t === "Review" || t === "AggregateRating" || t === "Rating")
          kaydet(bulgular, "5-puan/yorum", `${b} ${yol}: yasaklı tür "${t}"`);

      if (tl.some((t) => /Event$/.test(t))) {
        if (!d.name || typeof d.name !== "string") kaydet(bulgular, "7-event", `${b} ${yol}: Event name yok`);
        if (!(typeof d.startDate === "string" && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/.test(d.startDate)))
          kaydet(bulgular, "7-event", `${b} ${yol}: Event startDate geçersiz/yok: ${JSON.stringify(d.startDate)}`);
        const org = Array.isArray(d.organizer) ? d.organizer[0] : d.organizer;
        if (!org || typeof org !== "object" || !org.name) kaydet(bulgular, "7-event", `${b} ${yol}: Event organizer.name yok`);
      }

      if (tl.includes("BreadcrumbList") && !bulunamadi) {
        const ogeler = Array.isArray(d.itemListElement) ? d.itemListElement : [];
        if (!ogeler.length) kaydet(bulgular, "3-breadcrumb", `${b} ${yol}: itemListElement boş`);
        const sirali = [...ogeler].sort((x, y) => Number(x?.position) - Number(y?.position));
        sirali.forEach((o, i) => {
          const oy = `${b} ${yol} öğe ${i + 1}`;
          if (Number(o?.position) !== i + 1 || !Number.isInteger(o?.position))
            kaydet(bulgular, "3-breadcrumb", `${oy}: position ${JSON.stringify(o?.position)} (beklenen ${i + 1})`);
          const item = o?.item && typeof o.item === "object" ? o.item["@id"] || o.item.url : o?.item;
          const ad = o?.name ?? (o?.item && typeof o.item === "object" ? o.item.name : undefined);
          if (!ad) kaydet(bulgular, "3-breadcrumb", `${oy}: name yok`);
          if (!item) { kaydet(bulgular, "3-breadcrumb", `${oy}: item yok`); return; }
          const iu = urlCoz(item);
          if (!iu || !/^https?:$/.test(iu.protocol)) { kaydet(bulgular, "3-breadcrumb", `${oy}: item mutlak URL değil: ${item}`); return; }
          if (canUrl && iu.origin !== canUrl.origin) kaydet(bulgular, "3-breadcrumb", `${oy}: item farklı origin: ${item} (canonical ${canUrl.origin})`);
          if (i === sirali.length - 1 && canonical && item !== canonical)
            kaydet(bulgular, "3-breadcrumb", `${oy} (son): item ${item} ≠ canonical ${canonical}`);
        });
      }

      if (tl.includes("FAQPage")) {
        gorunen ??= gorunenMetin(html);
        const sorular = Array.isArray(d.mainEntity) ? d.mainEntity : d.mainEntity ? [d.mainEntity] : [];
        if (!sorular.length) kaydet(bulgular, "6-faq", `${b} ${yol}: FAQPage mainEntity boş`);
        sorular.forEach((q, qi) => {
          const qy = `${b} ${yol} soru ${qi + 1}`;
          const parcalar = [["name", q?.name], ["acceptedAnswer.text", q?.acceptedAnswer?.text]];
          for (const [alan, deger] of parcalar) {
            if (typeof deger !== "string" || !deger.trim()) { kaydet(bulgular, "6-faq", `${qy}: ${alan} yok`); continue; }
            const n = jsonMetinNormal(deger);
            if (gorunen.includes(n)) continue;
            // En uzun ortak önek: görünen metinde n'nin en uzun öneklerini ara
            let lo = 0, hi = n.length;
            while (lo < hi) {
              const mid = Math.ceil((lo + hi) / 2);
              if (gorunen.includes(n.slice(0, mid))) lo = mid; else hi = mid - 1;
            }
            const yer = lo > 0 ? gorunen.indexOf(n.slice(0, lo)) : -1;
            const ayrinti = lo > 0
              ? `ilk ${lo}/${n.length} karakter eşleşiyor; ilk fark: JSON ${kirp(n, lo - 15)} ↔ sayfa ${kirp(gorunen, yer + lo - 15)}`
              : `ilk karakter bile eşleşmiyor: JSON ${kirp(n, 0)}`;
            kaydet(bulgular, "6-faq", `${qy}: ${alan} görünen metinde birebir yok (${ayrinti})`);
          }
        });
      }
    });

    // 4. sayfa URL / @id (yalnız üst düzey düğümler)
    if (canUrl) {
      for (const [d, yol] of ustDugumler) {
        if (!d || typeof d !== "object") continue;
        const tl = turler(d);
        if (tl.some((t) => SERBEST_TURLER.has(t))) continue;
        if (tl.some((t) => SAYFA_TURLERI.has(t)) && typeof d.url === "string") {
          const u = urlCoz(d.url);
          if (!u) kaydet(bulgular, "4-url", `${b} ${yol} (${tl.join(",")}): url mutlak değil: ${d.url}`);
          else if (u.origin === canUrl.origin && d.url !== canonical)
            kaydet(bulgular, "4-url", `${b} ${yol} (${tl.join(",")}): url ${d.url} ≠ canonical ${canonical}`);
        }
        if (typeof d["@id"] === "string") {
          const u = urlCoz(d["@id"]);
          if (u && u.origin === canUrl.origin) {
            const once = d["@id"].split("#")[0];
            if (once !== canonical && once !== siteKoku)
              kaydet(bulgular, "4-url", `${b} ${yol} (${tl.join(",") || "?"}): @id ${d["@id"]} canonical (${canonical}) ya da site kökü değil`);
          }
        }
      }
    }
  });

  const hataSay = bulgular.filter((x) => x.tur === "HATA").length;
  const uyariSay = bulgular.length - hataSay;
  sayac.hata += hataSay;
  sayac.uyari += uyariSay;
  if (hataSay) sayac.hataliSayfa++;
  for (const k of new Set(bulgular.map((x) => x.kural))) {
    kuralSayisi[k].sayfalar.add(rel);
    kuralSayisi[k].ornek ||= { rel, mesaj: bulgular.find((x) => x.kural === k).mesaj };
  }
  if (bulgular.length) {
    cikti.push(`\n${rel}  (${hataSay} hata${uyariSay ? `, ${uyariSay} uyarı` : ""})`);
    for (const x of bulgular) cikti.push(`  [${x.tur} ${x.kural}] ${x.mesaj}`);
  }
}

console.log(cikti.join("\n") || "Bulgu yok.");
console.log("\n=== ÖZET ===");
console.log(`Klasör: ${kok}`);
console.log(`HTML sayfa: ${sayac.sayfa} | JSON-LD içeren: ${sayac.blokluSayfa} | blok: ${sayac.blok}`);
console.log(
  "Türler: " +
    Object.entries(turSayisi)
      .sort((a, b) => b[1] - a[1])
      .map(([t, n]) => `${t} ${n}`)
      .join(", "),
);
const kurallar = Object.entries(kuralSayisi).sort();
if (kurallar.length) {
  console.log("Kural bazında:");
  for (const [k, v] of kurallar)
    console.log(`  ${k}: ${v.hata} hata, ${v.uyari} uyarı, ${v.sayfalar.size} sayfa — örnek ${v.ornek.rel}`);
}
console.log(`Hata: ${sayac.hata} (${sayac.hataliSayfa} sayfa) | Uyarı: ${sayac.uyari}`);
console.log(sayac.hata ? "SONUÇ: KALDI" : "SONUÇ: GEÇTİ");
process.exit(sayac.hata ? 1 : 0);
