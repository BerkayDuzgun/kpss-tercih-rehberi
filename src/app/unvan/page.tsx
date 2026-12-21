import { DizinSayfasi } from "@/components/Dizin";
import { unvanlar } from "@/lib/acilis";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS unvanları ve taban puanları 2026 – Kadro Yolu",
  `Mühendis, tekniker, memur ve diğerleri: KPSS ile alım yapılan ${unvanlar.size} unvanın 2026/2 açık kadroları, 2026/1 ve 2025/2 taban puanları.`, "/unvan/");
export default function Sayfa() {
  return <DizinSayfasi tur="unvan" baslik="KPSS kadro unvanları" giris={`Son üç KPSS yerleştirme döneminde ilan edilen ${unvanlar.size} unvan. Sayı, açık 2026/2 dönemindeki kadro kodu sayısıdır.`} gruplar={[...unvanlar.values()]} />;
}
