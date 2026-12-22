import { OnayiSifirla } from "@/components/Kabuk";
import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Çerez politikası – Kadro Yolu", "Sitenin kullandığı yerel depolama kayıtları, reklam çerezleri ve onayınızı değiştirme yolu.", "/cerez-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><h1>Çerez politikası</h1>
    <p className="etiket -mt-2">Kadro Yolu · son güncelleme: 22 Aralık 2026</p>
    <h2>1. Zorunlu kayıtlar</h2>
    <p>Site, klasik çerez yerine tarayıcının yerel depolamasını kullanır. Kayıtların adı “kpss:” ile başlar ve yalnızca puanınızı, seçimlerinizi ve tercih taslağınızı saklar. Bu kayıtlar olmadan taslak sayfa yenilendiğinde kaybolur.</p>
    <h2>2. Reklam çerezleri</h2>
    <p>Sitede Google AdSense reklamları gösterilebilir.{!SITE.adClient && " Bu sürümde reklam kodu etkin değildir."} Google ve iş ortakları, bildirimdeki “Kabul et” düğmesine bastıktan sonra reklam göstermek, ölçmek ve kişiselleştirmek için çerez kullanabilir. Google dahil üçüncü taraf satıcılar, bu siteye ve diğer sitelere yaptığınız önceki ziyaretlere dayalı reklam sunmak için çerez kullanabilir.</p>
    <p>“Reddet” seçeneğinde reklam betiği hiç yüklenmez ve reklam alanı gösterilmez. Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google reklam ayarlarından</a>, üçüncü taraf satıcıların çerezlerini <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">aboutads.info/choices</a> adresinden kapatabilirsiniz. Google&apos;ın çerez kullanımı <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google reklam politikasında</a>, iş ortağı sitelerdeki veri kullanımı <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google iş ortağı siteleri politikasında</a> açıklanır. Sitede analiz veya sosyal medya çerezi yoktur.</p>
    <p>Ziyaret sayıları Cloudflare Web Analytics ile toplu olarak ölçülür; bu araç çerez veya yerel depolama kullanmaz.</p>
    <h2 id="onay">3. Onayınızı değiştirme</h2>
    <p>Aşağıdaki düğmeyle bildirimi yeniden açabilirsiniz. Tüm kayıtları silmek için tarayıcınızın site verileri ayarını kullanın; bu işlem tercih taslağınızı da siler.</p>
    <OnayiSifirla /></article>;
}
