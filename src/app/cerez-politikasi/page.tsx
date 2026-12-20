import { OnayiSifirla } from "@/components/Kabuk";
import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Çerez politikası – Kadro Metre", "Sitenin kullandığı yerel depolama kayıtları, reklam çerezleri ve onayınızı değiştirme yolu.", "/cerez-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><h1>Çerez politikası</h1>
    <p className="etiket -mt-2">Kadro Metre · kpss: önekli kayıtlar</p>
    <h2>1. Zorunlu kayıtlar</h2>
    <p>Site, klasik çerez yerine tarayıcının yerel depolamasını kullanır. Kayıtların adı “kpss:” ile başlar ve yalnızca puanınızı, seçimlerinizi ve tercih taslağınızı saklar. Bu kayıtlar olmadan taslak sayfa yenilendiğinde kaybolur.</p>
    <h2>2. Reklam çerezleri</h2>
    <p>{SITE.adClient ? "Google AdSense çerezleri yalnızca bildirimdeki “Kabul et” düğmesine bastıktan sonra kullanılır. “Yalnızca gerekli” seçeneğinde reklam betiği hiç yüklenmez." : "Sitede şu anda reklam, analiz veya sosyal medya çerezi yoktur."}</p>
    <h2>3. Onayınızı değiştirme</h2>
    <p>Aşağıdaki düğmeyle bildirimi yeniden açabilirsiniz. Tüm kayıtları silmek için tarayıcınızın site verileri ayarını kullanın; bu işlem tercih taslağınızı da siler.</p>
    <OnayiSifirla /></article>;
}
