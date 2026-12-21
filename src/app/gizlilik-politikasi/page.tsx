import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Gizlilik politikası – Kadro Yolu", "Girdiğiniz KPSS puanı ve tercih taslağının nerede saklandığı, hangi verilerin paylaşılmadığı ve çerezsiz ziyaret istatistiği.", "/gizlilik-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><h1>Gizlilik politikası</h1>
    <p className="etiket -mt-2">Kadro Yolu · yerel depolama</p>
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
    {SITE.adClient
      ? <><p>Reklam alanları Google AdSense ile sunulur. Çerez bildiriminde “Kabul et” demediğiniz sürece reklam betiği yüklenmez. Kabul ederseniz Google ve üçüncü taraf satıcılar, bu siteye ve diğer sitelere yaptığınız önceki ziyaretlere dayalı reklam sunmak için çerez kullanabilir. Bu sırada tarayıcınız Google sunucularına IP adresi gibi teknik bilgiler gönderir; puanınız ve tercih listeniz gönderilmez.</p>
        <p>Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google reklam ayarlarından</a> kapatabilirsiniz. Google&apos;ın verileri nasıl kullandığı <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google iş ortağı siteleri politikasında</a> açıklanır.</p></>
      : <p>Şu anda reklam gösterilmiyor ve reklam çerezi yoktur. Reklam eklenirse bu metin güncellenir ve onayınız ayrıca istenir.</p>}
    <h2>Paylaşım</h2>
    <p>“WhatsApp” veya “Kopyala” düğmelerine bastığınızda taslağın metni yalnızca sizin seçtiğiniz uygulamaya aktarılır.</p></article>;
}
