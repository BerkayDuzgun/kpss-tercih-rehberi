import DONEMLER from "../../data/donemler.json";

/**
 * Dönem sabitleri. Dönem kimlikleri data/donemler.json'dadır (ayrıştırıcı ve doğrulayıcı da oradan okur);
 * bu dosya ayların, belge adreslerinin ve metinlerde kullanılan biçimlerin tek yeridir.
 * Adımlar README.md, “Yeni dönem verisi geldiğinde” bölümündedir. Sayfa başlıkları, künyeler, açıklamalar
 * ve dizin metinleri dönem adlarını buradan okur; bu dosya dışında dönem adı sabit yazılmaz.
 */

/** Tercihleri açık dönem: kadro tabloları yayımlandı, yerleştirme puanı henüz yok */
export const ACIK: string = DONEMLER.acik;
/** Sonucu açıklanmış son dönem: açık dönem kadrolarının “geçen dönem tabanı” bu dönemdendir */
export const SONUC: string = DONEMLER.sonuc;
/** Seyir karşılaştırması için bir önceki sonuç dönemi (onceki_*.json) */
export const GECMIS: string = DONEMLER.gecmis;
/** Açık dönem kadro tablolarının ÖSYM'de yayımlandığı ay (künye ve kaynak satırları) */
export const ACIK_YAYIN = "Aralık 2026";
/** Sonuç döneminin puan listesinin yayımlandığı ay */
export const SONUC_YAYIN = "Temmuz 2026";
/** Geçmiş dönem puan listelerinin yayım ayı: ÖSYM dosya adları minmaxlisans07012026 ve minmaxonl07012026
 *  (ortaöğretim dosyasının adı 07012025 yazıyor; dönem 2025/2 olduğundan ÖSYM'deki yazım hatası sayılır, ay yazılır) */
export const GECMIS_YAYIN = "Ocak 2026";

/** “2026-2” → “2026/2” */
export const kisaDonem = (d: string) => d.replace("-", "/");
/** “2026-2” → “KPSS-2026/2” */
export const donemAdi = (d: string) => `KPSS-${kisaDonem(d)}`;
/** Sayfa başlıklarındaki yıl (“KPSS kadroları 2026”): açık dönemin yılı */
export const BASLIK_YILI = ACIK.slice(0, 4);

/** Açık dönemin ÖSYM belgeleri (kaynak bağlantıları). Yeni dönemde ÖSYM'deki yeni adreslerle değiştirilir */
export const ACIK_BELGELER = {
  tablo: {
    lisans: "https://dokuman.osym.gov.tr/web/2026/12/tablo-3-lisans-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-9h81io-16151244.pdf",
    onlisans: "https://dokuman.osym.gov.tr/web/2026/12/tablo-2on-lisans-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-mbv6da-16151005.pdf",
    ortaogretim: "https://dokuman.osym.gov.tr/web/2026/12/tablo-1ortaogretim-mezunlarinin-tercihleri-arasinda-gosterebilecegi-kadro-ve-pozisyonlar-wc0ydr-16151005.pdf",
  },
  nitelikLisans: "https://dokuman.osym.gov.tr/web/2026/12/lisans-mezunlari-cin-nitelik-kodlari-yas7q7-16152004.pdf",
  ozelKosullar: "https://dokuman.osym.gov.tr/web/2026/12/ozel-kosullar-5mwc6p-16151653.pdf",
} as const;

/** Sonuç döneminin ÖSYM belgeleri */
export const SONUC_BELGELER = {
  puanLisans: "https://dokuman.osym.gov.tr/web/2026/7/kpss-20261-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-lsans-24q42vum.pdf",
} as const;

/**
 * Kurallara kaynak olan tercih kılavuzu. SSS, rehber yazıları ve tercih adımlarındaki madde ve sayfa
 * numaraları bu belgeye göre yazıldı. Yeni kılavuz gelince bu satırları değiştirmek yetmez: alıntılanan
 * maddeler, tarihler ve ücretler yeni belgeyle tek tek karşılaştırılmalıdır (README'deki adım 6).
 */
export const KILAVUZ_DONEMI = "2026-2";
export const KILAVUZ = "https://dokuman.osym.gov.tr/web/2026/12/genel-bilgiler-60s0z5-16151004.pdf";
export const KILAVUZ_AD = `${donemAdi(KILAVUZ_DONEMI)} Tercih Kılavuzu (ÖSYM, Aralık 2026)`;
/** Kılavuzun tercih süresi (madde 3.1). Yeni kılavuzda değiştirilir */
export const KILAVUZ_TERCIH = "17–24 Aralık 2026";
export const KILAVUZ_TERCIH_SON = "24 Aralık 2026 saat 23.59";

/** Net ve standart değer hesabının dayandığı sınav yılı (hesap.json, 2026-KPSS Lisans kılavuzu ve sayısal bilgiler) */
export const SINAV_YILI = "2026";

/* Metinlerde kullanılan hazır biçimler */
/** “2026/2” */
export const ACIK_K = kisaDonem(ACIK);
/** “2026/1” */
export const SONUC_K = kisaDonem(SONUC);
/** “2025/2” */
export const GECMIS_K = kisaDonem(GECMIS);
/** “KPSS-2026/2” */
export const ACIK_AD = donemAdi(ACIK);
/** “KPSS-2026/1” */
export const SONUC_AD = donemAdi(SONUC);
/** “KPSS-2025/2” */
export const GECMIS_AD = donemAdi(GECMIS);
/** Kurallara kaynak kılavuzun dönemi, “KPSS-2026/1” (bkz. KILAVUZ_DONEMI) */
export const KILAVUZ_DONEM_AD = donemAdi(KILAVUZ_DONEMI);
