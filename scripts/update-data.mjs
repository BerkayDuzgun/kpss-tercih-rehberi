// İndirme → dönüştürme → doğrulama. İşletim sistemindeki Python 3'ü kendisi bulur.
import { spawnSync } from "node:child_process";
const candidates = process.platform === "win32" ? [["py", "-3"], ["python"]] : [["python3"], ["python"]];
const py = candidates.find(([c, ...a]) => spawnSync(c, [...a, "--version"]).status === 0);
if (!py) { console.error("Python 3 bulunamadı."); process.exit(1); }
const steps = process.argv.includes("--validate-only")
  ? ["validate_data.py"] : ["fetch_data.py", "parse_and_build.py", "validate_data.py"];
for (const s of steps) {
  console.log(`\n> ${s}`);
  const r = spawnSync(py[0], [...py.slice(1), "-B", `scripts/${s}`], { stdio: "inherit" });
  if (r.status !== 0) { console.error(`${s} tamamlanamadı; sonraki adımlara geçilmedi.`); process.exit(1); }
}
