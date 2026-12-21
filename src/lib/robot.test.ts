// Çalıştırma: node --test --experimental-strip-types src/lib/robot.test.ts (depo kökünden)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Profil, RobotKadro } from "./robot";

// Node .ts uzantısını ister, tsc (allowImportingTsExtensions kapalı) istemez: türlü dinamik içe aktarma ikisini de karşılar
const R: typeof import("./robot") = await import(new URL("./robot.ts", import.meta.url).href);
const {
  anahtar, ayristirmaKapsami, belgeSayimi, genelKod, listeyiBol, ogrenimMi, programAdlari, programIndeksi, programKodlari,
  puanaGoreSirala, robot, sartTuru, uygunluk,
} = R;

type Sozluk = Record<string, Record<string, string>>;
const oku = <T,>(ad: string): T => JSON.parse(readFileSync(join(process.cwd(), "public", "data", `${ad}.json`), "utf8")) as T;
const SOZ = oku<Sozluk>("nitelik_kodlari");
const D = "2026-2";
const T = (kod: string) => SOZ[D]?.[kod] ?? "";
const adlar = (kod: string, s: "lisans" | "onlisans" | "ortaogretim") => programAdlari(T(kod), s).map((x) => x.ad);
const profil = (x: Partial<Profil>): Profil => ({ seviye: "lisans", programlar: [], genelKabul: false, cinsiyet: null, belgeler: [], il: [], ...x });
/** Sözlükte metni şu kalıba uyan ilk kod (kod anlamı elle yazılmasın diye metinden aranır) */
const kodBul = (re: RegExp, donem = D) => {
  const k = Object.entries(SOZ[donem] ?? {}).find(([, t]) => re.test(t))?.[0];
  assert.ok(k, `sözlükte ${re} bulunamadı`);
  return k;
};

test("liste bölme: parantez içi virgül korunur, veya/veyahut ve noktalı virgül ayırır, ile ayırmaz", () => {
  assert.deepEqual(listeyiBol("Aa, Bb (x, y) veya Cc; Dd veyahut İnternet ile Pazarlama"), ["Aa", "Bb (x, y)", "Cc", "Dd", "İnternet ile Pazarlama"]);
});

test("lisans: gerçek metinlerden program adları", () => {
  assert.match(T("4003"), /^Türk Dili ve Edebiyatı lisans programından mezun olmak/);
  assert.deepEqual(adlar("4003", "lisans"), ["Türk Dili ve Edebiyatı"]);
  assert.match(T("4465"), /birinden mezun olmak\.$/); // PDF'te boşluk karakteri olmayan sözcük aralığı artık boşlukla okunur
  assert.deepEqual(adlar("4465", "lisans"), programAdlari("Bankacılık, Bankacılık Finans, Bankacılık ve Finans, Bankacılık ve Finansman, Finans ve Bankacılık, İşletme Ekonomisi ve Finans veya İşletme Ekonomisi lisans programlarının birindenmezunolmak.", "lisans").map((x) => x.ad), "eski bitişik yazım da aynı adları verir");
  assert.deepEqual(adlar("4465", "lisans"), ["Bankacılık", "Bankacılık Finans", "Bankacılık ve Finans", "Bankacılık ve Finansman", "Finans ve Bankacılık", "İşletme Ekonomisi ve Finans", "İşletme Ekonomisi"]);
  assert.deepEqual(adlar("4035", "lisans"), ["Rus ve İngiliz Dilleri ve Edebiyatları", "Rus ve İngiliz Dilleri ve Edebiyatları (Öğretmenlik)", "İngiliz ve Rus Dilleri ve Edebiyatları (Öğretmenlik)"]);
  assert.deepEqual(adlar("4001", "lisans"), [], "genel kod program adı üretmez");
});

test("ön lisans: gerçek metinlerden program adları", () => {
  assert.deepEqual(adlar("3007", "onlisans"), ["Anestezi", "Anestezi Teknikerliği"]);
  assert.deepEqual(adlar("3003", "onlisans"), ["Adalet"]);
  const p = adlar("3005", "onlisans");
  assert.equal(p.length, 7);
  assert.ok(p.includes("Paramedik") && p.includes("İlk ve Acil Yardım"));
  assert.ok(adlar("3167", "onlisans").includes("İnternet ile Pazarlama"));
});

test("ortaöğretim: alan ve dal biçimleri", () => {
  assert.deepEqual(programAdlari(T("2003"), "ortaogretim"), [
    { ad: "Adalet Alanı" },
    { ad: "Büro Yönetimi Alanı - Hukuk Sekreterliği Dalı", ust: "Büro Yönetimi Alanı" },
    { ad: "Büro Yönetimi ve Yönetici Asistanlığı Alanı - Hukuk Sekreterliği Dalı", ust: "Büro Yönetimi ve Yönetici Asistanlığı Alanı" },
  ]);
  // Alan adı yalnız ilk dalda yazılı; sonraki dallar aynı alana bağlanır, “Elektrik- Elektronik” birleştirilir
  assert.deepEqual(adlar("2086", "ortaogretim"), [
    "Raylı Sistemler Teknolojisi Alanı - Raylı Sistemler Makine Dalı", "Raylı Sistemler Teknolojisi Alanı - Raylı Sistemler Elektrik-Elektronik Dalı",
    "Raylı Sistemler Teknolojisi Alanı - Raylı Sistemler Mekatronik Dalı", "Raylı Sistemler Teknolojisi Alanı - Raylı Sistem Araçları Dalı",
  ]);
  assert.deepEqual(adlar("2131", "ortaogretim"), ["Dil ve Edebiyat Alanı", "Edebiyat Alanı", "Sosyal Bilimler ve Edebiyat Alanı"]);
  assert.deepEqual(adlar("2001", "ortaogretim"), []);
});

test("dizin: ad Türkçe harf farkına duyarsız, dal üst alanın kodlarını da alır", () => {
  const ix = programIndeksi(SOZ, D, "ortaogretim");
  const dal = ix.get(anahtar("RAYLI SİSTEMLER TEKNOLOJİSİ ALANI - RAYLI SİSTEMLER MAKİNE DALI"));
  assert.ok(dal);
  assert.ok(dal.kodlar.includes("2086") && dal.kodlar.includes("2085"), "dal, “Alanı ve Dalları” kodunu da karşılar");
  assert.equal(anahtar("Türk Dili ve Edebiyatı"), anahtar("turk dili ve edebiyati"));
});

test("kapsam: her düzeyde genel dışı öğrenim kodlarının hepsi en az bir ad verir", () => {
  for (const donem of ["2026-2", "2026-1"]) for (const s of ["lisans", "onlisans", "ortaogretim"] as const) {
    const k = ayristirmaKapsami(SOZ, donem, s);
    assert.ok(k.toplam > 50, `${donem} ${s} kod sayısı`);
    assert.equal(k.basarisiz.length, 0, `${donem} ${s}: ${k.basarisiz.map((x) => x.kod).join(",")}`);
  }
  assert.equal(genelKod(SOZ, D, "lisans"), "4001");
  assert.equal(genelKod(SOZ, D, "onlisans"), "3001");
  assert.equal(genelKod(SOZ, D, "ortaogretim"), "2001");
});

test("şart türleri metinden", () => {
  const erkek = kodBul(/cinsiyeti erkek/i), kadin = kodBul(/cinsiyeti kadın/i);
  assert.equal(sartTuru(erkek, T(erkek)).cinsiyet, "erkek");
  assert.equal(sartTuru(kadin, T(kadin)).cinsiyet, "kadin");
  assert.equal(sartTuru("x", "B Sınıfı Sürücü Belgesi sahibi olmak.").tur, "belge");
  assert.equal(sartTuru("x", "Son 5 yıl içinde en az YDS E düzeyinde İngilizce yeterliği almış olmak.").tur, "yds");
  assert.equal(sartTuru("x", "Bakınız: Başvurma Özel Şartları - Temizlik").tur, "ozel");
  assert.equal(sartTuru("x", "Bu kadro/pozisyonda vardiya sistemi uygulanmaktadır.").tur, "bilgi");
});

const turk = anahtar("Türk Dili ve Edebiyatı");
const surucu = kodBul(/Sınıfı Sürücü Belgesi sahibi olmak/), sertifika = kodBul(/Sertifikası sahibi olmak/);
const erkek = kodBul(/cinsiyeti erkek/i), kadin = kodBul(/cinsiyeti kadın/i);
const k = (nitelik: string[], il = "ANKARA"): RobotKadro => ({ donem: D, kod: nitelik.join("-"), nitelik, il });

test("öğrenim kodları VEYA, diğer şartlar VE", () => {
  const p = profil({ programlar: [turk] });
  assert.equal(uygunluk(k(["4003"]), p, SOZ).durum, "uygun");
  assert.equal(uygunluk(k(["4005", "4003"]), p, SOZ).durum, "uygun", "biri yeterli");
  assert.deepEqual(uygunluk(k(["4005", "4003"]), p, SOZ).eslesen, ["4003"]);
  assert.equal(uygunluk(k(["4005"]), p, SOZ).durum, "uygun-degil");
  const s = uygunluk(k(["4003", surucu, sertifika]), p, SOZ);
  assert.equal(s.durum, "sartli");
  assert.deepEqual(s.onaysiz.map((x) => x.kod), [surucu, sertifika]);
  assert.equal(uygunluk(k(["4003", surucu, sertifika]), { ...p, belgeler: [surucu] }, SOZ).durum, "sartli", "biri eksikse hâlâ şartlı");
  assert.equal(uygunluk(k(["4003", surucu, sertifika]), { ...p, belgeler: [surucu, sertifika] }, SOZ).durum, "uygun");
});

test("cinsiyet profilden çözülür", () => {
  const p = profil({ programlar: [turk] });
  assert.equal(uygunluk(k(["4003", erkek]), p, SOZ).durum, "sartli", "belirtilmemişse doğrulanacak");
  assert.equal(uygunluk(k(["4003", erkek]), { ...p, cinsiyet: "erkek" }, SOZ).durum, "uygun");
  const r = uygunluk(k(["4003", erkek]), { ...p, cinsiyet: "kadin" }, SOZ);
  assert.equal(r.durum, "uygun-degil");
  assert.equal(r.neden, "cinsiyet");
  assert.equal(uygunluk(k(["4003", kadin]), { ...p, cinsiyet: "kadin" }, SOZ).durum, "uygun");
});

test("genel kod yalnızca genelKabul açıkken eşleşir", () => {
  const p = profil({ programlar: [turk] });
  assert.equal(uygunluk(k(["4001"]), p, SOZ).durum, "uygun-degil");
  assert.equal(uygunluk(k(["4001"]), { ...p, genelKabul: true }, SOZ).durum, "uygun");
  assert.equal(uygunluk(k(["4001"]), profil({ genelKabul: true }), SOZ).durum, "uygun", "program seçmeden de genel kodlar");
});

test("il süzgeci ve öğrenim kodu olmayan kadro", () => {
  const p = profil({ programlar: [turk], il: ["İZMİR"] });
  assert.equal(uygunluk(k(["4003"], "ANKARA"), p, SOZ).neden, "il");
  assert.equal(uygunluk(k(["4003"], "İZMİR"), p, SOZ).durum, "uygun");
  const ozel = kodBul(/^Bakınız/);
  const b = uygunluk(k([ozel]), profil({ programlar: [turk] }), SOZ);
  assert.equal(b.durum, "sartli");
  assert.ok(b.ogrenimBelirsiz);
});

test("bilgi notu şart sayılmaz", () => {
  const not = kodBul(/uygulanmaktadır\.$/);
  const u = uygunluk(k(["4003", not]), profil({ programlar: [turk] }), SOZ);
  assert.equal(u.durum, "uygun");
  assert.deepEqual(u.bilgi.map((x) => x.kod), [not]);
});

test("puana göre sıralama", () => {
  const l = [70, null, 85, 80, 90];
  assert.deepEqual(puanaGoreSirala(l, (x) => x, 82), [80, 70, 85, 90, null]);
  assert.deepEqual(puanaGoreSirala(l, (x) => x, null), [90, 85, 80, 70, null]);
});

test("gerçek veri: her “uygun” kadro seçilen programın bir kodunu içerir", () => {
  for (const [s, ad] of [["lisans", "İşletme"], ["onlisans", "Adalet"], ["ortaogretim", "Raylı Sistemler Teknolojisi Alanı - Raylı Sistemler Makine Dalı"]] as const) {
    const veri = oku<RobotKadro[]>(s).filter((x) => x.donem === D);
    const p = profil({ seviye: s, programlar: [anahtar(ad)], cinsiyet: "erkek" });
    const kodlar = programKodlari(SOZ, D, s, p.programlar);
    assert.ok(kodlar.size > 0, `${ad} dizinde yok`);
    const { uygun, sartli } = robot(veri, p, SOZ);
    assert.ok(uygun.length + sartli.length > 0, `${ad}: sonuç yok`);
    for (const { k: x } of [...uygun, ...sartli]) {
      assert.ok(x.nitelik.some((n) => kodlar.has(n)) || !x.nitelik.some(ogrenimMi), `${x.kod} ${ad} kodlarını içermiyor`);
      assert.ok(!x.nitelik.some((n) => sartTuru(n, T(n)).cinsiyet === "kadin"), `${x.kod} kadın şartlı`);
    }
    for (const { k: x } of uygun) assert.ok(x.nitelik.every((n) => ogrenimMi(n) || ["cinsiyet", "bilgi"].includes(sartTuru(n, T(n)).tur)));
    // Dışarıda kalan her kadro gerçekten eşleşmiyor
    const icerde = new Set([...uygun, ...sartli].map((x) => x.k.kod));
    for (const x of veri) if (!icerde.has(x.kod) && x.nitelik.some((n) => kodlar.has(n)))
      assert.ok(x.nitelik.some((n) => sartTuru(n, T(n)).cinsiyet === "kadin"), `${x.kod} haksız yere elendi`);
  }
});

test("gerçek veri: belge listesi sıklığa göre, cinsiyet ve bilgi notu içermez", () => {
  const veri = oku<RobotKadro[]>("onlisans").filter((x) => x.donem === D);
  const b = belgeSayimi(veri, profil({ seviye: "onlisans", programlar: [anahtar("Adalet")] }), SOZ);
  assert.ok(b.length > 0);
  for (let i = 1; i < b.length; i++) assert.ok(b[i - 1]!.sayi >= b[i]!.sayi);
  assert.ok(b.every((x) => x.tur !== "cinsiyet" && x.tur !== "bilgi"));
});
