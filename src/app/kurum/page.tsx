import { DizinSayfasi } from "@/components/Dizin";
import { kurumlar } from "@/lib/acilis";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS kadro açan kurumlar ve taban puanları – Kadro Yolu",
  `KPSS-2026/2, 2026/1 ve 2025/2 dönemlerinde kadro ilan eden ${kurumlar.size} kurumun açık kadroları ve taban puanları, alfabetik sırayla.`, "/kurum/");
export default function Sayfa() {
  return <DizinSayfasi tur="kurum" baslik="KPSS ile kadro açan kurumlar" giris={`Son üç KPSS yerleştirme döneminde kadro ilan eden ${kurumlar.size} kurum. Sayı, açık 2026/2 dönemindeki kadro kodu sayısıdır.`} gruplar={[...kurumlar.values()]} />;
}
