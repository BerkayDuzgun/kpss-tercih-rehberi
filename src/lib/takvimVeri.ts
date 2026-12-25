import VERI from "../../data/takvim-2027.json";
import { type Adim, type TakvimVerisi, TUR_AD, adimlar } from "./takvim";

/** 2027 KPSS takvimi: data/takvim-2027.json (ÖSYM sınav takviminden; takvim.test.ts ham sayfayla karşılaştırır) */
export const TAKVIM = VERI as TakvimVerisi;

/** "2027-KPSS A Grubu (Alan Bilgisi) 1. gün" → "Alan Bilgisi 1. gün" */
const kisa = (ad: string) => ad.replace(/^\d{4}-KPSS A Grubu /, "").replace(/[()]/g, "");

/** Tablo satırları: üç oturumda ortak olan adım tek satır, oturuma özgü adım oturum adıyla */
export function takvimAdimlari(): (Adim & { etiket: string })[] {
  const n = TAKVIM.oturumlar.length;
  return adimlar(TAKVIM.oturumlar).map((a) => ({
    ...a,
    etiket: a.oturumlar.length === n ? TUR_AD[a.tur] : `${TUR_AD[a.tur]}: ${a.oturumlar.map(kisa).join(", ")}`,
  }));
}
