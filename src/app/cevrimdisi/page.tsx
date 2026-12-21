import type { Metadata } from "next";
import Link from "next/link";
import { KayitliListe } from "@/components/Uygulama";
import { pageMeta } from "@/lib/site";
export const metadata: Metadata = { ...pageMeta("Bağlantı yok – Kadro Yolu", "İnternet bağlantısı olmadan kayıtlı tercih taslağınızı görün.", "/cevrimdisi/"), robots: { index: false, follow: true } };
export default function Sayfa() {
  return (
    <div className="yazi">
      <h1>Bağlantı yok</h1>
      <p>Bu sayfa cihazınızda kayıtlı değil. Tercih taslağınız ve daha önce açtığınız kadro verisi çevrimdışıyken de kullanılabilir.</p>
      <KayitliListe />
      <p className="mt-6 flex flex-wrap gap-2"><Link href="/tercihlerim/" prefetch={false} className="dg-ana">Tercih taslağımı aç</Link><Link href="/" prefetch={false} className="dg-sade">Kadro ara</Link></p>
    </div>
  );
}
