# Kadro Metre

KPSS tercih ve kadro arama aracı. Depo ve klasör adı: `kpss-tercih-rehberi`.

ÖSYM'nin KPSS tercih kılavuzu tablolarını süzülebilir hâle getiren, mobil öncelikli statik web uygulaması. KPSS-2026/2'nin 1.822 açık kadro satırını (3.778 kadro) ve KPSS-2026/1'in 1.106 satırlık yerleştirme sonucunu içerir. Sunucu, veritabanı veya ücretli API gerektirmez.

## Özellikler

- Lisans (P3), Ön Lisans (P93), Ortaöğretim (P94) düzey seçimi
- Açık kadrolar için aynı kurum, unvan ve ildeki önceki dönem en düşük yerleştirme puanı; “Puanıma uygun” süzgeci
- Nitelik kodu sorgulama: kod numarası, bölüm adı veya “B sınıfı ehliyet” gibi ifadelerle; tek dokunuşla filtreye ekleme
- Kod rozetine dokununca o dönemin resmî açıklaması (açıklamalar dönem bazında saklanır)
- İl, kurum, unvan, istihdam şekli filtreleri; Türkçe karakter duyarsız arama; boş sonuçta hangi filtrenin daralttığını gösteren öneriler
- 30 sıralık tercih taslağı: sıra değiştirme, kurum ve il dağılımı, yazdırma/PDF, WhatsApp, kopyalama
- Masaüstünde yoğun tablo, mobilde kart görünümü; PWA bildirimi, site haritası, yapısal veri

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
```

**Yeni dönem açıklandığında:**

1. `scripts/sources.json` içine yeni dönemin tablo, nitelik, özel şart ve (açıklandıysa) puan PDF'lerini ekleyin. Dosya adı kalıbı: `kpssYYYY-N_{tablo|puan|nitelik}_{lisans|onlisans|ortaogretim}.pdf`, `kpssYYYY-N_ozel_kosullar.pdf`.
2. `scripts/parse_and_build.py` içindeki `PERIODS` sırasını güncelleyin (ilk eleman tercihi açık dönemdir, puanı aranmaz).
3. `src/lib/veri.ts` içindeki `ACIK` ve `SONUC` sabitlerini ve rehber metinlerindeki dönem adlarını güncelleyin.

ÖSYM sunucusu otomatik indirmeyi engellerse betik durur; elle indirilecek adresi ve `data/raw/` altındaki hedef dosya adını yazar. Engel aşılmaya çalışılmaz.

## Ortam değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayın. Yayından önce `NEXT_PUBLIC_SITE_URL` tanımlanmalıdır; canonical ve site haritası adresleri buna göre üretilir. `NEXT_PUBLIC_ADSENSE_CLIENT_ID` boşken hiçbir reklam alanı oluşmaz.

## Yayınlama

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
