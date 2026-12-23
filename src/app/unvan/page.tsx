import { ACIK_K, BASLIK_YILI, GECMIS_K, SONUC_K } from "@/lib/donem";
import { DizinSayfasi } from "@/components/Dizin";
import { unvanlar } from "@/lib/acilis";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(`KPSS unvanları ve taban puanları ${BASLIK_YILI} – Kadro Yolu`,
  `Mühendis, tekniker, memur ve diğerleri: KPSS ile alım yapılan ${unvanlar.size} unvanın ${ACIK_K} açık kadroları, ${SONUC_K} ve ${GECMIS_K} taban puanları.`, "/unvan/");
export default function Sayfa() {
  return <DizinSayfasi tur="unvan" baslik="KPSS kadro unvanları" giris={`Son üç KPSS yerleştirme döneminde ilan edilen ${unvanlar.size} unvan. Sayı, açık ${ACIK_K} dönemindeki kadro kodu sayısıdır.`} gruplar={[...unvanlar.values()]} />;
}
