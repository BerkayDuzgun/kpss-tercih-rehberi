import Link from "next/link";
export default function Yok() {
  return <div className="yazi"><h1>Sayfa bulunamadı</h1><p>Aradığınız adres taşınmış veya hatalı yazılmış olabilir.</p><Link href="/" className="dg-ana">Kadro aramaya dön</Link></div>;
}
