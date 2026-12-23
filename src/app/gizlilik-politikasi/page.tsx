import Link from "next/link";
import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Gizlilik politikası – Kadro Yolu", "Girdiğiniz KPSS puanı ve tercih taslağının nerede saklandığı, hangi verilerin paylaşılmadığı ve çerezsiz ziyaret istatistiği.", "/gizlilik-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><h1>Gizlilik politikası</h1>
    <p className="etiket -mt-2">Kadro Yolu · son güncelleme: 24 Aralık 2026</p>
    <p>Bu site kişisel veri toplamak üzere tasarlanmadı. Hesap açma, form doldurma veya kimlik doğrulama adımı yoktur.</p>
    <h2>Yalnızca cihazınızda tutulanlar</h2>
    <table className="mb-4 w-full border border-cizgi text-sm">
      <thead className="bg-lacivert-acik text-left"><tr><th className="p-2">Bilgi</th><th className="p-2">Amaç</th></tr></thead>
      <tbody className="divide-y divide-cizgi">
        <tr><td className="p-2">P3 / P93 / P94 puanınız</td><td className="p-2">Uygun kadroları süzmek</td></tr>
        <tr><td className="p-2">Seçtiğiniz düzey ve nitelik kodları</td><td className="p-2">Aramayı bir sonraki ziyarette hatırlamak</td></tr>
        <tr><td className="p-2">30 sıralık tercih taslağınız</td><td className="p-2">Listeyi sayfalar arasında korumak</td></tr>
        <tr><td className="p-2">Çerez bildirimine verdiğiniz yanıt</td><td className="p-2">Bildirimi tekrar göstermemek</td></tr>
      </tbody></table>
    <p>Bu bilgiler tarayıcınızın yerel depolamasında kalır ve sunucuya gönderilmez. Tarayıcı verilerini sildiğinizde kaybolur.</p>
    <h2>Sunucu kayıtları</h2>
    <p>Barındırma sağlayıcısı, hizmetin güvenliği için IP adresi, tarih ve tarayıcı bilgisini içeren standart erişim kayıtları tutabilir. Bu kayıtlar puanınızı veya listenizi içermez.</p>
    <h2>Ziyaret istatistikleri</h2>
    <p>Sitenin kaç kez ve hangi sayfalarının ziyaret edildiğini toplu olarak görmek için Cloudflare Web Analytics kullanılır. Bu araç çerez veya yerel depolama kullanmaz, sizi ziyaretler arasında tanımaz ve kişisel profil çıkarmaz. Sayfa açıldığında tarayıcınız Cloudflare&apos;e sayfa adresi, yönlendiren sayfa, tarayıcı türü ve sayfanın yüklenme süresi gibi teknik bilgileri gönderir; puanınız ve tercih listeniz gönderilmez. Biz yalnızca toplam sayıları görürüz. Ayrıntılar için <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare gizlilik politikasına</a> bakabilirsiniz.</p>
    <h2>Reklamlar</h2>
    <p>Sitede Google AdSense reklamları gösterilebilir. Reklam betiği yalnızca çerez bildiriminde “Kabul et” düğmesine basarsanız yüklenir; “Reddet” derseniz yüklenmez ve reklam alanı gösterilmez.{!SITE.adClient && " Bu sürümde reklam kodu etkin değildir."}</p>
    <p>Onay verirseniz Google dahil üçüncü taraf satıcılar, bu siteye ve diğer sitelere yaptığınız önceki ziyaretlere dayalı reklam sunmak için çerez kullanabilir. Google, reklam çerezleri sayesinde size bu siteye ve internetteki diğer sitelere yaptığınız ziyaretlere göre reklam gösterebilir. Bu sırada tarayıcınız Google sunucularına IP adresi gibi teknik bilgiler gönderir; puanınız ve tercih listeniz gönderilmez.</p>
    <p>Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google reklam ayarlarından</a> kapatabilir, üçüncü taraf satıcıların çerezlerini <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">aboutads.info/choices</a> adresinden reddedebilirsiniz. Google&apos;ın iş ortağı sitelerdeki verileri nasıl kullandığı <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google iş ortağı siteleri politikasında</a> açıklanır.</p>
    <h2>Android uygulaması</h2>
    <p>Kadro Yolu&apos;nun Google Play&apos;deki Android uygulaması bu siteyi cihazınızdaki Chrome tarayıcısı üzerinden açar (Trusted Web Activity). Uygulama kendisi ayrıca veri toplamaz; puanınız ve tercih taslağınız yukarıda anlatıldığı gibi yalnızca cihazınızda tutulur. Çerez ve reklam tercihleri sitedekiyle aynıdır ve bu sayfada anlatılan biçimde işler.</p>
    <h2>Onayınızı geri alma</h2>
    <p>Verdiğiniz yanıtı istediğiniz zaman değiştirebilirsiniz: her sayfanın alt bilgisindeki “Çerez tercihleri” bağlantısı sizi <Link href="/cerez-politikasi/#onay">çerez politikasındaki</Link> “Çerez tercihimi yeniden sor” düğmesine götürür. Düğmeye bastığınızda bildirim yeniden açılır ve “Reddet” seçeneğiyle reklam betiği bir sonraki sayfa açılışından itibaren yüklenmez.</p>
    <h2>Paylaşım</h2>
    <p>“WhatsApp” veya “Kopyala” düğmelerine bastığınızda taslağın metni yalnızca sizin seçtiğiniz uygulamaya aktarılır.</p></article>;
}
