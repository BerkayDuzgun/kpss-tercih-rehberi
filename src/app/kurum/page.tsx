import { ACIK_AD, ACIK_K, GECMIS_K, SONUC_K } from "@/lib/donem";
import { DizinSayfasi } from "@/components/Dizin";
import { kurumlar } from "@/lib/acilis";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS kadro açan kurumlar ve taban puanları – Kadro Yolu",
  `${ACIK_AD}, ${SONUC_K} ve ${GECMIS_K} dönemlerinde kadro ilan eden ${kurumlar.size} kurumun açık kadroları ve taban puanları, alfabetik sırayla.`, "/kurum/");
export default function Sayfa() {
  return <DizinSayfasi tur="kurum" baslik="KPSS ile kadro açan kurumlar" giris={`Son üç KPSS yerleştirme döneminde kadro ilan eden ${kurumlar.size} kurum. Sayı, açık ${ACIK_K} dönemindeki kadro kodu sayısıdır.`} gruplar={[...kurumlar.values()]} />;
}
