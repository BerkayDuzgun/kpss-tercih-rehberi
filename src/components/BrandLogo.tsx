// Kadro Metre amblemi: mühür halkası içinde simetrik sütun başlığı (abaküs, ekinus,
// yivli gövde) ve altında bronz ölçek cetveli; orta çizgi dizin işaretidir.
// Geometri 48 birimlik viewBox'ta elle yazıldı; public/favicon.svg ve icon-*.svg buradan türer.

type Ton = "acik" | "koyu";

const RENK: Record<Ton, { murekkep: string; bronz: string }> = {
  acik: { murekkep: "#102438", bronz: "#8C6239" },
  koyu: { murekkep: "#F4F2EC", bronz: "#C49A6C" },
};

function Amblem({ ton, boyut, className = "" }: { ton: Ton; boyut: number; className?: string }) {
  const { murekkep, bronz } = RENK[ton];
  return (
    <svg viewBox="0 0 48 48" width={boyut} height={boyut} aria-hidden="true" focusable="false"
      className={`shrink-0 ${className}`}>
      <circle cx="24" cy="24" r="21.75" fill="none" stroke={murekkep} strokeWidth="2.5" />
      <circle cx="24" cy="24" r="18.5" fill="none" stroke={murekkep} strokeWidth="0.75" />
      <rect x="11" y="10.5" width="26" height="3.5" fill={murekkep} />
      <polygon points="13.5,15 34.5,15 31,19 17,19" fill={murekkep} />
      <path fill={murekkep} d="M17 20.5h3v9h-3zM22.5 20.5h3v9h-3zM28 20.5h3v9h-3z" />
      <rect x="9.5" y="31" width="29" height="2.5" fill={bronz} />
      <path fill={bronz}
        d="M11.5 33.5h1v3h-1zM35.5 33.5h1v3h-1zM14.5 33.5h1v2h-1zM17.5 33.5h1v2h-1zM20.5 33.5h1v2h-1zM26.5 33.5h1v2h-1zM29.5 33.5h1v2h-1zM32.5 33.5h1v2h-1zM23 33.5h2v5.5h-2z" />
    </svg>
  );
}

export function BrandLogo({ tur = "tam", ton = "acik", boyut = 32, className = "" }: {
  tur?: "tam" | "amblem"; ton?: "acik" | "koyu"; boyut?: number; className?: string;
}) {
  // Tek başına amblem süstür; erişilebilir adı çevreleyen bağlantı/öğe verir.
  if (tur === "amblem") return <Amblem ton={ton} boyut={boyut} className={className} />;
  const { murekkep, bronz } = RENK[ton];
  return (
    <span role="img" aria-label="Kadro Metre"
      className={`inline-flex shrink-0 items-center whitespace-nowrap ${className}`}
      style={{ gap: Math.round(boyut * 0.25) }}>
      <Amblem ton={ton} boyut={boyut} />
      <span aria-hidden="true" className="inline-flex items-baseline" style={{ gap: Math.round(boyut * 0.22) }}>
        <span className="font-serif font-semibold leading-none tracking-[-0.01em]"
          style={{ fontSize: Math.round(boyut * 0.58), color: murekkep }}>Kadro Metre</span>
        <span className="font-mono font-medium leading-none tracking-[0.12em]"
          style={{ fontSize: Math.max(9, Math.round(boyut * 0.34)), color: bronz }}>KPSS</span>
      </span>
    </span>
  );
}
