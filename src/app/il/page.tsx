import { ACIK_AD, ACIK_K, GECMIS_K, SONUC_K } from "@/lib/donem";
import { DizinSayfasi } from "@/components/Dizin";
import { IL_ESIK, ilSayisi, iller } from "@/lib/acilis";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("İllere göre KPSS kadroları ve taban puanları – Kadro Yolu",
  `${ACIK_AD}'de en az ${IL_ESIK} kadro kodu açılan ${iller.size} ilin kadroları, kurumları ve ${SONUC_K}, ${GECMIS_K} taban puanları.`, "/il/");
export default function Sayfa() {
  return <DizinSayfasi tur="il" baslik="İllere göre KPSS kadroları" giris={`${ACIK_AD} döneminde ${ilSayisi} ilde kadro açıldı. Burada en az ${IL_ESIK} kadro kodu açılan ${iller.size} il yer alıyor; diğer illerin kadrolarını aramada il süzgeciyle görebilirsiniz. Sayı, açık ${ACIK_K} dönemindeki kadro kodu sayısıdır.`} gruplar={[...iller.values()]} />;
}
