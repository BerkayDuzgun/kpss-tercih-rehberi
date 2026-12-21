import { DizinSayfasi } from "@/components/Dizin";
import { IL_ESIK, ilSayisi, iller } from "@/lib/acilis";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("İllere göre KPSS kadroları ve taban puanları – Kadro Yolu",
  `KPSS-2026/2'de en az ${IL_ESIK} kadro kodu açılan ${iller.size} ilin kadroları, kurumları ve 2026/1, 2025/2 taban puanları.`, "/il/");
export default function Sayfa() {
  return <DizinSayfasi tur="il" baslik="İllere göre KPSS kadroları" giris={`KPSS-2026/2 döneminde ${ilSayisi} ilde kadro açıldı. Burada en az ${IL_ESIK} kadro kodu açılan ${iller.size} il yer alıyor; diğer illerin kadrolarını aramada il süzgeciyle görebilirsiniz. Sayı, açık 2026/2 dönemindeki kadro kodu sayısıdır.`} gruplar={[...iller.values()]} />;
}
