import { strict as assert } from "node:assert";
import { test } from "node:test";
// Node .ts uzantısını ister, tsc istemez: türlü dinamik içe aktarma ikisini de karşılar
const { okunur }: typeof import("./bicim") = await import(new URL("./bicim.ts", import.meta.url).href);

test("okunur: büyük harfli adları Türkçe kurallarla düzeltir", () => {
  assert.equal(okunur("ESKİŞEHİR OSMANGAZİ ÜNİVERSİTESİ"), "Eskişehir Osmangazi Üniversitesi");
  assert.equal(okunur("DEVLET DEMİRYOLLARI TAŞIMACILIK A.Ş GENEL MÜDÜRLÜĞÜ"), "Devlet Demiryolları Taşımacılık A.Ş Genel Müdürlüğü");
  assert.equal(okunur("AFET VE ACİL DURUM YÖNETİMİ BAŞKANLIĞI"), "Afet ve Acil Durum Yönetimi Başkanlığı");
  assert.equal(okunur("VERİ HAZ.VE KONT. İŞLETMENİ"), "Veri Haz.ve Kont. İşletmeni");
  assert.equal(okunur("IĞDIR / MERKEZ"), "Iğdır / Merkez");
  assert.equal(okunur("KİT SÖZLEŞMELİ"), "KİT Sözleşmeli");
  assert.equal(okunur("T.C. ZİRAAT BANKASI"), "T.C. Ziraat Bankası");
  assert.equal(okunur("III. DERECE"), "III. Derece");
});
test("okunur: karışık yazılmış ve boş değerlere dokunmaz", () => {
  assert.equal(okunur("Zaten Düzgün"), "Zaten Düzgün");
  assert.equal(okunur(""), "");
  assert.equal(okunur(null), "");
});
