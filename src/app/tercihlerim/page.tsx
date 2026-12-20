import { TercihListesi } from "@/components/TercihListesi";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Tercih taslağım – KPSS Kadro & Tercih Rehberi", "30 sıralık KPSS tercih taslağınızı sıralayın, kurum ve il dağılımını görün, yazdırın veya paylaşın.", "/tercihlerim/");
export default function Sayfa() {
  return <div className="mx-auto max-w-5xl px-4 py-6"><h1 className="text-2xl font-bold text-lacivert md:text-3xl">Tercih taslağım</h1><TercihListesi /></div>;
}
