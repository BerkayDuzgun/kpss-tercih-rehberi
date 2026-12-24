// Kadro Yolu amblemi: Lise Yolu ailesinin "iki eğik yüz ve aralarında yukarı açılan yol" geometrisinin
// KPSS uyarlaması. İki yüz dikey eksene göre ayna simetriğidir, daha geniş ve ağırdır; üst kenarları
// merkeze doğru hafifçe yükselir, aralarındaki yol tabanda dar başlayıp yukarı doğru açılır.
// Geometri 32 birimlik viewBox'ta elle yazıldı; public/favicon.svg ve icon-*.svg aynı yolları kullanır:
// burayı değiştirirsen o dosyaları da güncelle.

type Ton = "acik" | "koyu";

export const AMBLEM_VIEWBOX = "0 0 32 32";
export const AMBLEM_PATHS: readonly { d: string; rol: "ana" | "vurgu" }[] = [
  { d: "M2.5 7L11.5 5L14.5 26H6Z", rol: "ana" }, // sol yüz: lacivert (koyu zeminde taş rengi)
  { d: "M29.5 7L20.5 5L17.5 26H26Z", rol: "vurgu" }, // sağ yüz: bronz
];

const RENK: Record<Ton, { ana: string; vurgu: string }> = {
  acik: { ana: "#102438", vurgu: "#B07A45" },
  koyu: { ana: "#F4F2EC", vurgu: "#C49A6C" },
};

function Amblem({ ton, boyut, className = "" }: { ton: Ton; boyut: number; className?: string }) {
  return (
    <svg viewBox={AMBLEM_VIEWBOX} width={boyut} height={boyut} aria-hidden="true" focusable="false"
      className={`shrink-0 ${className}`}>
      {AMBLEM_PATHS.map((p) => <path key={p.d} d={p.d} fill={RENK[ton][p.rol]} />)}
    </svg>
  );
}

export function BrandLogo({ tur = "tam", ton = "acik", boyut = 32, className = "" }: {
  tur?: "tam" | "amblem"; ton?: "acik" | "koyu"; boyut?: number; className?: string;
}) {
  // Tek başına amblem süstür; erişilebilir adı çevreleyen bağlantı/öğe verir.
  if (tur === "amblem") return <Amblem ton={ton} boyut={boyut} className={className} />;
  const koyu = ton === "koyu";
  return (
    <span role="img" aria-label="Kadro Yolu"
      className={`inline-flex shrink-0 items-center whitespace-nowrap ${className}`}
      style={{ gap: Math.round(boyut * 0.22) }}>
      <Amblem ton={ton} boyut={boyut} />
      <span aria-hidden="true" className="inline-flex items-center" style={{ gap: Math.round(boyut * 0.2) }}>
        <span className="font-sans font-semibold leading-none tracking-[-0.02em]"
          style={{ fontSize: Math.round(boyut * 0.6), color: RENK[ton].ana }}>Kadro Yolu</span>{/* flex içinde görünmez boşluk: metin "Kadro Yolu KPSS" diye okunur (WCAG 2.5.3) */}{" "}
        <span className={`rounded-sm border px-1 py-0.5 font-mono text-[10px] font-medium leading-none tracking-[0.12em] ${
          koyu ? "border-[#F4F2EC]/40 text-[#F4F2EC]/80" : "border-[#D6D1C7] text-[#102438]/70"}`}>KPSS</span>
      </span>
    </span>
  );
}
