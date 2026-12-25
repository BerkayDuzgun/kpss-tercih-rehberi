# Kadro Yolu

KPSS tercih ve kadro arama aracı. Depo ve klasör adı: `kpss-tercih-rehberi`.

ÖSYM'nin KPSS tercih kılavuzu tablolarını süzülebilir hâle getiren, mobil öncelikli statik web uygulaması. KPSS-2026/2'nin 1.822 açık kadro satırını (3.778 kadro) ve KPSS-2026/1'in 1.106 satırlık yerleştirme sonucunu içerir. Sunucu, veritabanı veya ücretli API gerektirmez.

## Özellikler

- Lisans (P3), Ön Lisans (P93), Ortaöğretim (P94) düzey seçimi
- Açık kadrolar için aynı kurum, unvan ve ildeki önceki dönem en düşük yerleştirme puanı; “Puanıma uygun” süzgeci
- Nitelik kodu sorgulama: kod numarası, bölüm adı veya “B sınıfı ehliyet” gibi ifadelerle; tek dokunuşla filtreye ekleme
- Kod rozetine dokununca o dönemin resmî açıklaması (açıklamalar dönem bazında saklanır)
- İl, kurum, unvan, istihdam şekli filtreleri; Türkçe karakter duyarsız arama; boş sonuçta hangi filtrenin daralttığını gösteren öneriler
- 30 sıralık tercih taslağı: sıra değiştirme, kurum ve il dağılımı, yazdırma/PDF, WhatsApp, kopyalama
- Masaüstünde yoğun tablo, mobilde kart görünümü
- Açılış sayfaları: `/kurum/…`, `/unvan/…`, `/nitelik/…` (derlemede `src/lib/acilis.ts` verisinden; yalnızca son üç dönemde kullanılan kodlar)
- Yüklenebilir uygulama (PWA): çevrimdışı kadro verisi ve tercih taslağı

## Sayfa ölçütleri

Liste sayfaları derlemede `src/lib/acilis.ts` verisinden üretilir. Ölçütün altında kalan sayfa hiç üretilmez (noindex de değildir) ve site haritasına girmez. Sayılar KPSS-2026/2 açık kadro kodlarıdır.

| Sayfa | Adres | Ölçüt | Bugün |
|---|---|---|---|
| İl | `/il/<il>/` | ilde en az 15 kadro kodu (`IL_ESIK`) | 42 |
| Öğrenim düzeyi | `/duzey/lisans/`, `/duzey/on-lisans/`, `/duzey/ortaogretim/` | düzeyde en az 50 kadro kodu (`DUZEY_ESIK`) | 3 |
| İstihdam şekli | `/istihdam/<şekil>/` | ÖSYM tablosunun “istihdam şekli” sütunundaki değerde en az 50 kadro kodu (`ISTIHDAM_ESIK`). 2025/2 puan listesinde bu sütun olmadığından önceki dönem yalnızca 2026/1 | 3 |
| İl × düzey | `/il/<il>/<düzey>/` | il sayfası olan ilde o düzeyde en az 20 kadro kodu (`IL_DUZEY_ESIK`) ve ilde birden çok düzey (tek düzeyli ilde il sayfasının aynısı olurdu). İl sayfası düzey başına en çok 8 satır, bu sayfa 24 satır gösterir | 15 |
| Kurum, unvan | `/kurum/…`, `/unvan/…` | üç dönemde toplam 3 kayıttan azsa sayfa noindex olur ve haritaya girmez (`INCE_ESIK`) | — |

Düzey ve istihdam sayfalarına kurum, unvan ve il dizinlerinden; il × düzey sayfalarına il sayfasından ve düzey sayfasından bağlantı verilir.

## Yerel kurulum

Node.js 20.9+ gerekir.

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build        # statik çıktı: out/
npm start            # out/ klasörünü yerelde sunar
```

## Veriyi güncelleme

Python 3 gerekir (Windows'ta `py -3 -m pip`).

```bash
pip install -r scripts/requirements.txt
npm run update-data     # indir → dönüştür → doğrula
npm run validate-data   # yalnızca doğrula
npm test                # birim sınamaları (2027 takviminin ham ÖSYM sayfasıyla karşılaştırması dahil)
npm run test:jsonld     # derlemeden sonra: out/ içindeki bütün JSON-LD (context, BreadcrumbList, canonical, FAQPage = görünen metin, Event)
```

### Yeni dönem verisi geldiğinde

Site üç dönemle çalışır: **açık** dönem (tercihler sürüyor, puan yok), **sonuç** dönemi (geçen dönem tabanı) ve **geçmiş** dönem (seyir satırı). Örnek: KPSS-2027/1 tercihleri açıldığında açık `2027-1`, sonuç `2026-2`, geçmiş `2026-1` olur.

1. **Resmî dosyaları `data/raw/` altına koyun.** Adlar:
   - açık dönem: `kpssYYYY-N_tablo_{lisans|onlisans|ortaogretim}.pdf`, `kpssYYYY-N_nitelik_{…}.pdf`, `kpssYYYY-N_ozel_kosullar.pdf`
   - sonuç dönemi: aynıları ve `kpssYYYY-N_puan_{…}.pdf` (yerleştirme en küçük/en büyük puanlar)
   - geçmiş dönem: `kpssYYYY-N_tablo_{…}.pdf`, `kpssYYYY-N_nitelik_{…}.pdf` ve puan listesi; puan listesi `kpss_YYYY-N_{…}_minmax.pdf` ya da `kpssYYYY-N_puan_{…}.pdf` adıyla olabilir, yani eski sonuç dönemi dosyaları yeniden adlandırılmadan kullanılır.

   ÖSYM sunucusu otomatik indirmeye izin vermiyor; dosyaları tarayıcıdan indirip bu adlarla kaydedin, `scripts/sources.json` ve `data/raw/manifest.json` kayıtlarını (adres, SHA-256) ekleyin.
2. **Dönemleri tek yerde değiştirin:** `data/donemler.json` (`acik`, `sonuc`, `gecmis`). Ayrıştırıcı, doğrulayıcı ve site dönem kimliklerini buradan okur.
3. **Önce kuru çalıştırın** (yayındaki veriye dokunmaz, çıktı verdiğiniz klasöre yazılır):
   ```bash
   py -3 scripts/parse_and_build.py --kuru data/raw <geçici-klasör> --donemler 2027-1,2026-2,2026-1
   ```
   Çıktıdaki `dönemler:` satırını, `kayıt` sayılarını ve `EKSİK RESMİ DOSYALAR` listesini kontrol edin.
4. **Veriyi üretin ve doğrulayın:** `py -3 scripts/parse_and_build.py`, ardından `npm run validate-data` (kadro kodunun 2.–3. hanesinin dönem numarasıyla tutması, açık dönemde puan olmaması, geçmiş dönem sözlüğü gibi denetimler dönemleri `data/donemler.json`'dan alır).
5. **Metin sabitlerini güncelleyin:** `src/lib/donem.ts` içinde `ACIK_YAYIN` / `SONUC_YAYIN` (yayın ayı), `ACIK_BELGELER` ve `SONUC_BELGELER` (ÖSYM belge adresleri). Sayfa başlıkları, künye, açıklamalar, dizin metinleri ve Hakkında'daki Dataset bu dosyadan okur; başka dosyada dönem adı sabit yazılmaz.
6. **Kılavuz değiştiyse elle doğrulayın:** `KILAVUZ`, `KILAVUZ_AD`, `KILAVUZ_DONEMI` yeni tercih kılavuzuna çevrilirse SSS, `/kpss-nasil-isler/`, `/tercih-rehberi/` ve `/rehber/` yazılarındaki madde, sayfa, tarih ve ücret bilgilerini yeni belgeyle tek tek karşılaştırın. Bu yazılardaki tarihler ve ücretler (ör. “KPSS-2026/1'de ücret 170,00 TL”) belgeye ait olgular olduğu için bilerek sabite bağlanmamıştır. Puan hesabı için yeni sınav yılında `SINAV_YILI` ve `scripts/build_hesap.py` ile `public/data/hesap.json` güncellenir.
7. **Test:** `npx tsc --noEmit`, `npm test`, `npm run validate-data`, `npm run build`; ardından tarayıcıda ana sayfa, `/tercihlerim/`, bir il/kurum/unvan/nitelik sayfası ve `/hakkinda/` 360, 430 ve 1280 px genişlikte açılıp künyede yeni dönem adının göründüğü kontrol edilir.

ÖSYM sunucusu otomatik indirmeyi engellerse betik durur; elle indirilecek adresi ve `data/raw/` altındaki hedef dosya adını yazar. Engel aşılmaya çalışılmaz.

## Ortam değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayın. Yayından önce `NEXT_PUBLIC_SITE_URL` tanımlanmalıdır; canonical ve site haritası adresleri buna göre üretilir. `NEXT_PUBLIC_ADSENSE_CLIENT` boşken hiçbir reklam alanı, reklam betiği veya `ads.txt` oluşmaz.

### Reklam yerleri

Tek bileşen `src/components/AdSlot.tsx`, yapılandırma `src/lib/reklam.ts`:

| Yer | Nerede | Yükseklik |
|---|---|---|
| `liste` | Kart görünümünde 6. karttan sonra, sonra her 12 kartta bir (en çok 3); tablo görünümünde yok | 250 px mobil, 280 px masaüstü |
| `sonuc` | Arama sonuçları, kadro robotu sonuçları ve puan hesabının altında | 280 px |
| `yan` | Yalnızca ≥1280 px, sonuçların sağında yapışkan sütun | 300×600 |
| `icerik` | “KPSS nasıl işler?” ve SSS sayfalarında iki bölüm arasında (en çok 2) | 280 px |

- Betik yalnızca çerez bandında “Kabul et” seçilince ve yer ekrana yaklaşınca yüklenir; “Reddet” seçilirse yerler hiç çizilmez.
- Yükseklikler sabittir, düzen kaymaz. Yerleşimi görmek için `NEXT_PUBLIC_REKLAM_ONIZLEME=1` ile derleyin.
- **AdSense panelinde Otomatik reklamlar kapalı tutulmalı.** Mobilde yapışkan (anchor) ve tam ekran (vignette) reklamlar kullanımı engeller.
- Üst bant, puan/arama paneli, filtreler, pencereler, robot formu ve tercih listesi reklamsızdır.

## Uygulama (PWA)

- `public/sw.js` elle yazılmıştır. Derlemenin son adımı `scripts/sw-surum.mjs` sürümünü içerik özetiyle doldurur; yeni sürüm açık sekmeler kapanınca devreye girer.
- Yalnızca kendi kaynağımızdaki dosyalar saklanır; reklam betiği önbelleğe girmez.
- Google Play (TWA) için `ANDROID_PAKET` ve `ANDROID_SHA256` tanımlanırsa `/.well-known/assetlinks.json` üretilir.

## Yayınlama

`NEXT_PUBLIC_SITE_URL` (https://…) zorunludur; CI ve Cloudflare Pages'te tanımsızsa derleme durur.

- **Vercel:** Depoyu içe aktarın, ortam değişkenlerini ekleyin.
- **Cloudflare Pages:** Derleme komutu `npm run build`, çıktı klasörü `out`.
- **GitHub Pages (proje sitesi):** `NEXT_PUBLIC_BASE_PATH=/kpss-tercih-rehberi` ile derleyip `out/` klasörünü yayınlayın.

## GitHub'a yükleme

```bash
git remote add origin https://github.com/KULLANICI/kpss-tercih-rehberi.git
git push -u origin main
```

## Uyarı

ÖSYM veya kadro ilan eden kurumlarla bağlantılı değildir. Kod MIT lisanslıdır; veriler ÖSYM'nin yayımladığı dosyalardan derlenmiştir. Kaynakların ayrıntısı: [DATA_SOURCES.md](DATA_SOURCES.md).
