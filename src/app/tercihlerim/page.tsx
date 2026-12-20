import { TercihListesi } from "@/components/TercihListesi";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Tercih taslağım – Kadro Metre", "30 sıralık KPSS tercih taslağınızı sıralayın, kurum ve il dağılımını görün, yazdırın veya paylaşın.", "/tercihlerim/");
export default function Sayfa() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 print:max-w-none print:p-0">
      <h1 className="font-serif text-3xl font-semibold text-lacivert print:hidden md:text-4xl">Tercih taslağım</h1>
      <TercihListesi />
    </div>);
}
