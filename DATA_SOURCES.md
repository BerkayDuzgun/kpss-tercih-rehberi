# Veri kaynakları

Kadro Yolu'nun kullandığı tüm dosyalar ÖSYM'nindir. ÖSYM'nin doküman sunucusu otomatik indirmeyi engellediği için 20 Aralık 2026'da tarayıcıyla elle indirilmiştir. Tam adresler `scripts/sources.json`, boyut ve SHA-256 özetleri `data/raw/manifest.json` içindedir.

| Dosya | İçerik | Kullanılan alanlar |
|---|---|---|
| `kpss2026-2_tablo_{lisans,onlisans,ortaogretim}.pdf` | KPSS-2026/2 tercih kılavuzu Tablo-3, 2, 1 | Kadro kodu, kurum, istihdam şekli, unvan, il, ilçe, birim, teşkilat, kadro sayısı, nitelik kodları |
| `kpss2026-2_nitelik_*.pdf`, `kpss2026-2_ozel_kosullar.pdf` | 2026/2 nitelik kodları ve özel koşullar nitelik kodları listesi (başvurma özel şartlarının tam metni dâhil değildir) | Kod ve açıklama |
| `kpss2026-1_tablo_*.pdf`, `kpss2026-1_nitelik_*.pdf`, `kpss2026-1_ozel_kosullar.pdf` | KPSS-2026/1 kılavuz tabloları | Aynı |
| `kpss2026-2_kilavuz.pdf` | KPSS-2026/2 tercih kılavuzu: Genel Bilgiler ve Başvurma Özel Şartları (18 sayfa, Aralık 2026; kullanıcı elle indirdi) | Veri olarak işlenmez; SSS, tercih rehberi ve rehber yazılarındaki madde ve sayfa numaralarının (1.3–1.5, 3.1, 3.4, 3.7, 4.5, 4.6, özel şart 2.11, 2.13, 2.21, Diğer Hususlar) kaynağıdır. Bu kılavuzda yerleştirme ücreti hükmü yoktur |
| `kpss2026-1_kilavuz.pdf` | KPSS-2026/1 tercih kılavuzu: Genel Bilgiler ve Başvurma Özel Şartları (17 sayfa) | Önceki dönemin kılavuzu; 2026/2 ile karşılaştırma için saklanır |
| `kpss2026-1_puan_*.pdf` | KPSS-2026/1 yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar | Kontenjan, yerleşen, en küçük ve en büyük puan |
| `osym_sinav_takvimi_20261224.html` | ÖSYM sınav takvimi sayfası (https://www.osym.gov.tr/TR,8797/takvim.html), koordinatör oturumun 24.12.2026 kaydı | 2027-KPSS A Grubu başvuru, geç başvuru, sınav ve sonuç tarihleri → `data/takvim-2027.json`; `src/lib/takvim.test.ts` ham sayfayı bağımsız okuyup her tarihi karşılaştırır. Takvimde 2027 için KPSS Lisans (B grubu), Ön Lisans, Ortaöğretim ve EKPSS satırı yoktur. |

KPSS-2025/2 sonuç dosyaları, kadro tabloları ve nitelik kodları `public/data/onceki_*.json` içine işlenir ve önceki dönem karşılaştırmasında kullanılır. 2026-KPSS Lisans sayısal bilgileri ile kılavuzdaki Tablo-2 ağırlıkları `hesap.json`'a yazılır (`scripts/build_hesap.py`). Bu dosyalar kullanıcı tarafından elle indirilmiştir. KPSS-2025/1 kullanılmaz.

## Kayıt sayıları

| Düzey | 2026/2 satır | 2026/2 kadro | 2026/1 satır | 2026/1 kadro | 2026/1 yerleşen |
|---|---:|---:|---:|---:|---:|
| Lisans (P3) | 982 | 2.180 | 555 | 977 | 976 |
| Ön Lisans (P93) | 656 | 1.030 | 410 | 828 | 828 |
| Ortaöğretim (P94) | 184 | 568 | 141 | 278 | 278 |

2026/1 kadro ve yerleşen toplamları kamuoyuna duyurulan sayılarla aynıdır. Nitelik sözlüğü: 2026/2'de 1.223, 2026/1'de 1.187 kod.

## Bilinen sınırlar

- 2026/2 yerleştirme puanları tercih döneminden sonra açıklanır; dosyalarda yoktur.
- Kadro kodları her dönem yeniden verilir. Açık kadronun “önceki dönem” puanı, aynı **kurum + unvan + il** üçlüsündeki 2026/1 kadrolarından alınır (lisans 303/982, ön lisans 229/656, ortaöğretim 59/184 satırda eşleşme vardır). Nitelik veya kadro sayısı farklı olabilir; eşleşme yoksa puan gösterilmez.
- Aynı nitelik kodu dönemden döneme farklı metin taşıyabilir (ör. 3313). Bu yüzden açıklamalar dönem bazında saklanır ve her kadro kendi döneminin metniyle gösterilir.
- Bazı kodların (çoğu 73xx/77xx aralığında, ayrıca 6262 gibi) listedeki metni “Bakınız: Başvurma Özel Şartları – …” biçimindedir; şartın tam metni kılavuz kitapçığındadır (2026/1 için `kpss2026-1_kilavuz.pdf`; 2026/2 kitapçığı depoda yoktur). 7xxx kodlarının hepsi özel şart değildir (ör. YDS dil kodları, ruhsat ve belge kodları).

## Denetimler

Dönüştürme sırasında (`parse_and_build.py`): kılavuzdaki kadro sayısı ile puan tablosundaki kontenjan her satırda eşit olmalı; puan tablosundaki kadro adı kılavuzdaki unvan ve ili içermeli; aynı dönemde bir kod iki farklı metin taşıyamaz.

`npm run validate-data`: satır eşikleri, zorunlu alanlar, her nitelik kodunun açıklaması, puanların 50–100 aralığı ve tutarlılığı (yerleşen ≤ kadro, en düşük ≤ en yüksek), kadro kodlarının tekilliği, 81 il, Türkçe karakter bozulması, JSON geçerliliği ve dosya boyutları.

## Boyut

Ham PDF'ler toplam yaklaşık 9,5 MB'tır ve depoya dâhildir (50 MB'ı aşan dosya yok). `public/data/` toplamı yaklaşık 1,1 MB.
