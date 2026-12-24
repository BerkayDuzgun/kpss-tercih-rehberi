// Next.js Windows'ta önden yükleme dosyalarını __next.sayfa/__PAGE__.txt olarak yazıyor; tarayıcı noktalı adı istiyor.
import { copyFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
const gez = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? gez(p) : [p]; });
let n = 0;
for (const p of gez("out")) {
  const parca = relative("out", p).split(sep), i = parca.findIndex((x) => x.startsWith("__next."));
  if (i >= 0 && i < parca.length - 1) { copyFileSync(p, join("out", ...parca.slice(0, i), parca.slice(i).join("."))); n++; }
}
if (n) console.log(`postbuild: ${n} önden yükleme dosyası düzeltildi`);

// AdSense: istemci kimliği tanımlıysa out/ads.txt üretilir (f08c47fec0942fa0 Google'ın sabit TAG kimliğidir)
import { writeFileSync } from "node:fs";
const reklamKimligi = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";
const pub = /^ca-(pub-\d{10,20})$/.exec(reklamKimligi.trim());
if (pub) {
  // app-ads.txt: Play'deki uygulamaların AdMob reklamları için aynı satır (AdMob ve AdSense aynı yayıncı hesabı)
  for (const ad of ["ads.txt", "app-ads.txt"]) writeFileSync(join("out", ad), `google.com, ${pub[1]}, DIRECT, f08c47fec0942fa0\n`);
  console.log(`postbuild: ads.txt ve app-ads.txt yazıldı (${pub[1]})`);
} else if (reklamKimligi) console.warn("postbuild: NEXT_PUBLIC_ADSENSE_CLIENT 'ca-pub-…' biçiminde değil; ads.txt yazılmadı");

// Google Play (TWA): paket adı ve imza parmak izi tanımlıysa Digital Asset Links dosyası üretilir
import { mkdirSync } from "node:fs";
const paket = (process.env.ANDROID_PAKET ?? "").trim(), sha = (process.env.ANDROID_SHA256 ?? "").split(",").map((s) => s.trim()).filter(Boolean);
if (paket && sha.length) {
  if (!/^[a-z][\w]*(\.[a-z][\w]*)+$/i.test(paket) || !sha.every((s) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(s)))
    console.warn("postbuild: ANDROID_PAKET / ANDROID_SHA256 biçimi hatalı; assetlinks.json yazılmadı");
  else {
    mkdirSync(join("out", ".well-known"), { recursive: true });
    writeFileSync(join("out", ".well-known", "assetlinks.json"), JSON.stringify([{
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: paket, sha256_cert_fingerprints: sha },
    }], null, 2));
    console.log(`postbuild: assetlinks.json yazıldı (${paket})`);
  }
}
// Yayın derlemesinde site adresi tanımlı olmalı: canonical, og:url ve sitemap bundan üretilir
if (process.env.CI || process.env.CF_PAGES) {
  if (!/^https:\/\//.test(process.env.NEXT_PUBLIC_SITE_URL ?? "")) {
    console.error("postbuild: yayın derlemesinde NEXT_PUBLIC_SITE_URL (https://…) tanımlı olmalı"); process.exit(1);
  }
}
