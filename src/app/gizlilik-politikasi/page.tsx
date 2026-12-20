import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Gizlilik politikası – Kadro Metre", "Girdiğiniz KPSS puanı ve tercih taslağının nerede saklandığı, hangi verilerin paylaşılmadığı.", "/gizlilik-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><h1>Gizlilik politikası</h1>
    <p className="etiket -mt-2">Kadro Metre · yerel depolama</p>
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
    <h2>Reklamlar</h2>
    {SITE.adClient
      ? <p>Reklam alanları Google AdSense ile sunulur. Çerez bildiriminde onay vermediğiniz sürece reklam betiği yüklenmez. Onay verirseniz Google, reklamları ölçmek ve kişiselleştirmek için çerez kullanabilir; bunu <a href="https://adssettings.google.com">Google reklam ayarlarından</a> yönetebilirsiniz.</p>
      : <p>Şu anda reklam veya ziyaretçi analizi aracı kullanılmıyor. Eklenirse bu metin güncellenir ve onayınız ayrıca istenir.</p>}
    <h2>Paylaşım</h2>
    <p>“WhatsApp” veya “Kopyala” düğmelerine bastığınızda taslağın metni yalnızca sizin seçtiğiniz uygulamaya aktarılır.</p></article>;
}
