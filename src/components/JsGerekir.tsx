/**
 * JavaScript kapalıyken etkileşimli aracın yerine görünen not (JS açıkken <noscript> hiç çizilmez; ilk ekran etkilenmez).
 * JS'siz okunabilen statik sayfalara yönlendirir. Yükleniyor yer tutucuları layout'taki noscript stiliyle (.js-gerek) gizlenir.
 */
export function JsGerekir({ arac, className = "" }: { arac: string; className?: string }) {
  const bag = "font-medium text-lacivert underline underline-offset-4";
  return (
    <noscript>
      <div className={`border-l-4 border-kehribar bg-kehribar-zemin px-3 py-2 text-sm leading-relaxed text-metin ${className}`}>
        <p><b>{arac} JavaScript gerektirir.</b> Tarayıcınızda JavaScript&apos;i açınız. JavaScript olmadan kadroları ve taban puanlarını{" "}
          <a className={bag} href="/kurum/">kurum</a>, <a className={bag} href="/il/">il</a>, <a className={bag} href="/unvan/">unvan</a> ve{" "}
          <a className={bag} href="/nitelik-kodlari/">nitelik kodu</a> sayfalarından okuyabilirsiniz.</p>
      </div>
    </noscript>
  );
}
