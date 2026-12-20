import Link from "next/link";
export default function Yok() {
  return (
    <div className="yazi">
      <h1>Sayfa bulunamadı</h1>
      <p className="etiket -mt-2">Hata 404</p>
      <p>Aradığınız adres taşınmış veya hatalı yazılmış olabilir. Kadro aramasına ana sayfadan devam edebilirsiniz.</p>
      <p className="mt-6"><Link href="/" className="dg-ana">Kadro aramaya dön</Link></p>
    </div>
  );
}
