import Link from "next/link";
import { Search } from "@/components/Ikon";

/** 404: aradığı sayfayı bulamayan adaya doğrudan arama ve dizin bağlantıları sunar.
 *  Formlar düz GET gönderir; JavaScript yüklenmeden de ana sayfadaki aramayı açar (?q=, ?kod=). */
const DIZIN = [["/kurum/", "Kurumlar"], ["/unvan/", "Unvanlar"], ["/il/", "İller"], ["/nitelik-kodlari/", "Nitelik kodları"], ["/tercih-rehberi/", "Tercih rehberi"]] as const;

export default function Yok() {
  return (
    <div className="yazi">
      <h1>Sayfa bulunamadı</h1>
      <p className="etiket -mt-2">Hata 404</p>
      <p>Aradığınız adres taşınmış veya hatalı yazılmış olabilir. Aşağıdan kurum, unvan, il ya da nitelik kodu ile arayabilirsiniz.</p>

      <form action="/" method="get" role="search" className="mt-6">
        <label htmlFor="yok-q" className="block text-sm font-semibold">Kurum, unvan, il veya kadro kodu</label>
        <div className="mt-1 flex gap-2">
          <input id="yok-q" name="q" type="search" enterKeyHint="search" required placeholder="ör. memur, mühendis, Konya" className="alan min-h-12 min-w-0 flex-1 text-base" />
          <button type="submit" className="dg-ana shrink-0"><Search size={18} aria-hidden />Ara</button>
        </div>
      </form>

      <form action="/" method="get" className="mt-4">
        <label htmlFor="yok-kod" className="block text-sm font-semibold">Nitelik kodu</label>
        <div className="mt-1 flex gap-2">
          <input id="yok-kod" name="kod" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required placeholder="ör. 4001" aria-describedby="yok-kod-not" className="alan min-h-12 w-32 font-mono text-base" />
          <button type="submit" className="dg-sade shrink-0">Kadroları göster</button>
        </div>
        <p id="yok-kod-not" className="mt-1 text-sm text-soluk">Dört haneli kodu yazın; bu kodu arayan kadrolar listelenir.</p>
      </form>

      <h2>Göz atın</h2>
      <ul className="ciplar">{DIZIN.map(([h, a]) => <li key={h}><Link href={h} prefetch={false} className="cip gecis hover:border-lacivert">{a}</Link></li>)}</ul>
      <p className="mt-6"><Link href="/" className="dg-ana">Kadro aramaya dön</Link></p>
    </div>
  );
}
