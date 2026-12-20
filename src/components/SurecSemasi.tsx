/* KPSS sürecinin akış şeması. Elle yazılmış satır içi SVG; renkler globals.css değişkenlerinden gelir,
   koyu temada kendiliğinden değişir. Şema süs amaçlıdır (aria-hidden); aynı bilgi hemen ardından gelen <ol> içindedir. */

export type Adim = { no: number; kisa: [string, string?] };

const KUTU = { stroke: "var(--cizgi-koyu)", fill: "var(--kart)" } as const;
const OK = "var(--soluk)";

function Numara({ x, y, no }: { x: number; y: number; no: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize="11" fontWeight="600" letterSpacing="1" fill="var(--bronz-parlak)" className="font-mono">{String(no).padStart(2, "0")}</text>;
}

/* Masaüstü: yedi kutu yan yana */
function Yatay({ adimlar }: { adimlar: Adim[] }) {
  const w = 88, g = 20, h = 84, y = 8;
  const toplam = adimlar.length * w + (adimlar.length - 1) * g;
  return (
    <svg viewBox={`0 0 ${toplam} ${h + 2 * y}`} width="100%" aria-hidden="true" focusable="false" className="hidden font-sans md:block">
      {adimlar.map((a, i) => {
        const x = i * (w + g);
        const cx = x + w / 2;
        return (
          <g key={a.no}>
            <rect x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} {...KUTU} strokeWidth="1" />
            <Numara x={cx} y={y + 24} no={a.no} />
            <text x={cx} y={y + (a.kisa[1] ? 48 : 56)}textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--metin)">{a.kisa[0]}</text>
            {a.kisa[1] && <text x={cx} y={y + 65} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--metin)">{a.kisa[1]}</text>}
            {i < adimlar.length - 1 && (
              <path d={`M${x + w + 3} ${y + h / 2}H${x + w + g - 4}M${x + w + g - 8} ${y + h / 2 - 4}L${x + w + g - 4} ${y + h / 2}L${x + w + g - 8} ${y + h / 2 + 4}`} stroke={OK} strokeWidth="1.25" fill="none" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* Mobil: kutular alt alta, numara solda */
function Dikey({ adimlar }: { adimlar: Adim[] }) {
  const w = 280, h = 40, g = 18;
  const toplam = adimlar.length * h + (adimlar.length - 1) * g;
  return (
    <svg viewBox={`0 0 ${w} ${toplam}`} width="100%" aria-hidden="true" focusable="false" className="mx-auto block max-w-sm font-sans md:hidden">
      {adimlar.map((a, i) => {
        const y = i * (h + g);
        const etiket = a.kisa[1] ? `${a.kisa[0]} ${a.kisa[1]}` : a.kisa[0];
        return (
          <g key={a.no}>
            <rect x="0.5" y={y + 0.5} width={w - 1} height={h - 1} {...KUTU} strokeWidth="1" />
            <line x1="44" y1={y + 8} x2="44" y2={y + h - 8} stroke="var(--cizgi)" strokeWidth="1" />
            <Numara x={22} y={y + h / 2 + 4} no={a.no} />
            <text x="58" y={y + h / 2 + 5} fontSize="14" fontWeight="600" fill="var(--metin)">{etiket}</text>
            {i < adimlar.length - 1 && (
              <path d={`M${w / 2} ${y + h + 3}V${y + h + g - 4}M${w / 2 - 4} ${y + h + g - 8}L${w / 2} ${y + h + g - 4}L${w / 2 + 4} ${y + h + g - 8}`} stroke={OK} strokeWidth="1.25" fill="none" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function SurecSemasi({ adimlar }: { adimlar: Adim[] }) {
  return (
    <figure className="my-6 border border-cizgi bg-kart-2 p-3 md:p-4">
      <Dikey adimlar={adimlar} />
      <Yatay adimlar={adimlar} />
    </figure>
  );
}
