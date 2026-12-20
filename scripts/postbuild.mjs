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
