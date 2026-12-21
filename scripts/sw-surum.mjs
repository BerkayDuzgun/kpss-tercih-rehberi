// out/sw.js içindeki sürümü derleme içeriğinin özetiyle doldurur: içerik değişmediyse sürüm de değişmez.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const h = createHash("sha256");
for (const p of ["index.html", "tercihlerim/index.html", "cevrimdisi/index.html", "kadro-robotu/index.html", "puan-hesapla/index.html", "nitelik-kodlari/index.html",
  ...readdirSync("out/data").sort().map((x) => join("data", x))]) h.update(readFileSync(join("out", p)));
const surum = h.digest("hex").slice(0, 12), sw = readFileSync("out/sw.js", "utf8");
if (!sw.includes('"__SURUM__"')) { console.error("sw-surum: sw.js içinde __SURUM__ yok"); process.exit(1); }
writeFileSync("out/sw.js", sw.replace('"__SURUM__"', `"${surum}"`));
console.log(`sw-surum: ${surum}`);
