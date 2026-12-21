import { KadroRobotu } from "@/components/KadroRobotu";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Bölümüme uygun KPSS kadroları – Kadro Yolu",
  "Mezun olduğunuz lisans, ön lisans veya ortaöğretim programını seçin; başvurabileceğiniz açık kadroları ve geçen dönem taban puanlarıyla karşılaştırmasını görün.", "/kadro-robotu/");
export default function Sayfa() {
  return (
    <>
      <section className="bg-marka text-marka-metin">
        <div className="mx-auto max-w-7xl px-4 pt-4 pb-5 md:pt-8 md:pb-8">
          <p className="text-sm text-marka-soluk">Kadro robotu</p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">Bölümünüze uygun kadrolar</h1>
          <p className="mt-2 max-w-3xl text-base text-marka-soluk">Mezun olduğunuz programı seçin. Robot, nitelik kodu açıklamalarından programınızı kabul eden kadroları bulur, cinsiyet ve belge şartlarını ayırır, puanınızı geçen dönem tabanıyla karşılaştırır.</p>
        </div>
      </section>
      <KadroRobotu />
    </>
  );
}
