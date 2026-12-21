# KPSS verisinin bağımsız doğrulaması

**Tarih:** 2026-12-21 · **Betik:** `scripts/bagimsiz_dogrula.py` (yalnızca okur; hiçbir veri dosyasını değiştirmez)

Bu belge iki aşamayı anlatır: ilk doğrulamada bulunan iki ayrıştırma hatası (nitelik metinlerinde kayıp boşluk, kadro tablosunda kesik basılmış kurum adı) aynı gün `parse_and_build.py` içinde düzeltildi ve veri yeniden üretildi. Aşağıdaki sayılar düzeltmeden sonraki son durumdur; düzeltmeden önceki bulgular ilgili bölümlerde ayrıca yazılıdır.

## Yöntem

| | Ana okuyucu (`scripts/parse_and_build.py`) | Bağımsız okuyucu (`scripts/bagimsiz_dogrula.py`) |
|---|---|---|
| Kütüphane | PyMuPDF (`pymupdf`) | PyMuPDF (`pymupdf`), başka sınıf/işlev |
| Hücre okuma | `page.find_tables()` + `table.extract()` | Yalnızca sözcük kutuları: `page.get_text("words")` |
| Sütunlar | Tablo bulucunun hücreleri, başlık adıyla eşleme | Sayfadaki dikey çizgilerin x konumları; başlık sözcükleri bu aralıklara düşürülerek sütun adı bulunur |
| Satırlar | Tablo bulucunun satırları | İlk sütunu boydan boya kesen yatay çizgilerin oluşturduğu bantlar; her bantta tek bir kod (9 haneli kadro kodu / 4 haneli nitelik kodu) aranır. Kodsuz ya da çok kodlu bant ayrıca raporlanır |
| Puanlar | Sayfa metninin satır satır düzenli ifadeyle okunması | Puan tablosu da aynı bant + sütun yöntemiyle; ayrıca kontenjan = kadro adedi, yerleşen + boş = kontenjan, puan tablosu unvanı = kadro tablosu unvanı denetlenir |

Ortamda `pdfplumber`, `pypdf` ve `pdfminer.six` kurulu değildir; ağdan paket indirilmedi. Bu yüzden ikinci okuyucu aynı kütüphanenin tamamen farklı bir çıkarma yolunu kullanır ve `parse_and_build.py`'den hiçbir şey içe aktarmaz.

Kaynak dosyalar: `data/raw/kpss2026-1_{tablo,puan,nitelik}_{lisans,onlisans,ortaogretim}.pdf`, `kpss2026-2_{tablo,nitelik}_*.pdf`, `kpss2026-{1,2}_ozel_kosullar.pdf` (sha256 değerleri `data/raw/manifest.json` ile aynı; `npm run validate-data` denetler).

Yeniden üretmek için: `py -I scripts/bagimsiz_dogrula.py --ornek 50 --tohum 20261221`

## Özet

| Denetim | Karşılaştırılan | Fark |
|---|---|---|
| Kadro kayıtları (3 düzey × 2 dönem; 2026/1: 555 + 410 + 141, 2026/2: 982 + 656 + 184) | 2.928 kayıt, 40.992 alan (`donem, kod, kurum, istihdam, unvan, il, ilce, birim, teskilat, adet, nitelik, yer, min, max`) | **0** |
| Kayıt kümesi (yayında olup PDF'te olmayan ya da tersi) | 2.928 | **0** |
| Puan tablosu iç tutarlılığı (kontenjan = adet, yerleşen + boş = kontenjan, unvan aynı) | 1.106 kayıt (2026/1) | **0** |
| Koda bağlanamayan / çok kodlu satır bandı | tüm tablo ve sözlük sayfaları | **0** |
| Nitelik sözlüğü metinleri (`nitelik_kodlari.json`) | 2.410 kod (2026/2: 1.223, 2026/1: 1.187) | **0** (düzeltmeden önce 12 eksik boşluk, aşağıda) |
| Kadro tablosunda kesik basılmış kurum adı, puan tablosundaki tam adla tamamlanan | 2026/1 ön lisans, 74 kayıt | **0** (iki okuyucu aynı kuralı bağımsız uygular) |

## 50 rastgele kayıt

Seçim: Python `random.Random(20261221).sample(...)`, 2.928 kaydın tamamı arasından (düzey, dönem, kod sırasına göre dizilmiş anahtarlardan). Dağılım: Lisans 2026/1 10, Lisans 2026/2 15, Ön lisans 2026/1 5, Ön lisans 2026/2 12, Ortaöğretim 2026/1 5, Ortaöğretim 2026/2 3.

“Ham PDF satırı” sütunu, bağımsız okuyucunun o satır bandından sütun sırasıyla okuduğu hücrelerdir (`¦` hücre ayırıcı, `·` PDF'te boş hücre, son kısım Nit sütunları). Sayfa numaraları 1'den başlar. 2026/2 kadrolarının puanı henüz yoktur (`—`). Eşleşen alan: 12 alan (`kurum, istihdam, unvan, il, ilce, birim, teskilat, adet, nitelik, yer, min, max`).

**Sonuç: 50 kaydın 50'si tüm alanlarda eşleşti.**

| # | Kadro kodu | Düzey | Dönem | Tablo s. | Ham PDF satırı (kadro tablosu) | Puan s. | Ham PDF satırı (puan tablosu) | Yayımlanan kayıt | Eşleşen alan | Sonuç |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 301013993 | Lisans | 2026/1 | 1 | 301013993 ¦ 74922 ¦ ADIYAMAN İL ÖZEL İDARESİ ¦ MEMUR ¦ ŞEHİR PLANCISI ¦ ADIYAMAN ¦ MERKEZ ¦ MERKEZ ¦ TH ¦ 6 ¦ 1 ¦ 4757 | 1 | 301013993 ¦ ADIYAMAN İL ÖZEL İDARESİ / ADIYAMAN / MERKEZ ¦ ŞEHİR PLANCISI ¦ 1 ¦ 1 ¦ 0 ¦ 84,85328 ¦ 84,85328 | ADIYAMAN İL ÖZEL İDARESİ / MEMUR / ŞEHİR PLANCISI / ADIYAMAN / MERKEZ / birim — / MERKEZ / adet 1 / nitelik 4757 / yer 1 / min 84,85328 / max 84,85328 | 12/12 | Eşleşti |
| 2 | 301014518 | Lisans | 2026/1 | 3 | 301014518 ¦ 75347 ¦ DEVLET HAVA MEYDANLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ MEMUR ¦ MALATYA ¦ AKÇADAĞ ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4001 7322 | 2 | 301014518 ¦ DEVLET HAVA MEYDANLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ / MALATYA / TAŞRA ¦ MEMUR ¦ 1 ¦ 1 ¦ 0 ¦ 96,99915 ¦ 96,99915 | DEVLET HAVA MEYDANLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / MEMUR / MALATYA / AKÇADAĞ / birim — / TAŞRA / adet 1 / nitelik 4001 7322 / yer 1 / min 96,99915 / max 96,99915 | 12/12 | Eşleşti |
| 3 | 301015001 | Lisans | 2026/1 | 5 | 301015001 ¦ 75528 ¦ ELEKTRİK ÜRETİM A.Ş. GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ TEKİRDAĞ ¦ MARMARAEREĞLİSİ ¦ TAŞRA ¦ · ¦ · ¦ 2 ¦ 4639 | 4 | 301015001 ¦ ELEKTRİK ÜRETİM A.Ş. GENEL MÜDÜRLÜĞÜ / TEKİRDAĞ / TAŞRA ¦ MÜHENDİS ¦ 2 ¦ 2 ¦ 0 ¦ 83,27109 ¦ 83,40442 | ELEKTRİK ÜRETİM A.Ş. GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / MÜHENDİS / TEKİRDAĞ / MARMARAEREĞLİSİ / birim — / TAŞRA / adet 2 / nitelik 4639 / yer 2 / min 83,27109 / max 83,40442 | 12/12 | Eşleşti |
| 4 | 301015330 | Lisans | 2026/1 | 6 | 301015330 ¦ 75801 ¦ HAZİNE VE MALİYE BAKANLIĞI ¦ MEMUR ¦ HAZİNE AVUKATI ¦ ANTALYA ¦ KAŞ ¦ TAŞRA ¦ AH ¦ 6 ¦ 1 ¦ 4419 7205 7326 7361 | 5 | 301015330 ¦ HAZİNE VE MALİYE BAKANLIĞI / ANTALYA / TAŞRA ¦ HAZİNE AVUKATI ¦ 1 ¦ 1 ¦ 0 ¦ 92,62022 ¦ 92,62022 | HAZİNE VE MALİYE BAKANLIĞI / MEMUR / HAZİNE AVUKATI / ANTALYA / KAŞ / birim — / TAŞRA / adet 1 / nitelik 4419 7205 7326 7361 / yer 1 / min 92,62022 / max 92,62022 | 12/12 | Eşleşti |
| 5 | 301015540 | Lisans | 2026/1 | 7 | 301015540 ¦ 74888 ¦ METEOROLOJİ GENEL MÜDÜRLÜĞÜ ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ ADANA ¦ TÜM İLÇELER ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4683 | 6 | 301015540 ¦ METEOROLOJİ GENEL MÜDÜRLÜĞÜ / ADANA / TAŞRA ¦ MÜHENDİS ¦ 1 ¦ 1 ¦ 0 ¦ 80,33541 ¦ 80,33541 | METEOROLOJİ GENEL MÜDÜRLÜĞÜ / SÖZLEŞMELİ PERSONEL / MÜHENDİS / ADANA / TÜM İLÇELER / birim — / TAŞRA / adet 1 / nitelik 4683 / yer 1 / min 80,33541 / max 80,33541 | 12/12 | Eşleşti |
| 6 | 301015890 | Lisans | 2026/1 | 8 | 301015890 ¦ 75621 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI ¦ MEMUR ¦ İCRA MEMURU ¦ İSTANBUL ¦ TÜM İLÇELER ¦ TAŞRA ¦ GİH ¦ 8 ¦ 6 ¦ 4419 4421 4427 4429 4431 4459 4503 7315 | 7 | 301015890 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / İSTANBUL / TAŞRA ¦ İCRA MEMURU ¦ 6 ¦ 6 ¦ 0 ¦ 89,69752 ¦ 90,38210 | SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / MEMUR / İCRA MEMURU / İSTANBUL / TÜM İLÇELER / birim — / TAŞRA / adet 6 / nitelik 4419 4421 4427 4429 4431 4459 4503 7315 / yer 6 / min 89,69752 / max 90,3821 | 12/12 | Eşleşti |
| 7 | 301016009 | Lisans | 2026/1 | 9 | 301016009 ¦ 75641 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI ¦ MEMUR ¦ İCRA MEMURU ¦ VAN ¦ TÜM İLÇELER ¦ TAŞRA ¦ GİH ¦ 7 ¦ 2 ¦ 4421 4427 4429 4431 4459 4503 7315 | 8 | 301016009 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / VAN / TAŞRA ¦ İCRA MEMURU ¦ 2 ¦ 2 ¦ 0 ¦ 79,56222 ¦ 80,31204 | SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / MEMUR / İCRA MEMURU / VAN / TÜM İLÇELER / birim — / TAŞRA / adet 2 / nitelik 4421 4427 4429 4431 4459 4503 7315 / yer 2 / min 79,56222 / max 80,31204 | 12/12 | Eşleşti |
| 8 | 301016065 | Lisans | 2026/1 | 9 | 301016065 ¦ 75929 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ BÜRO PERSONELİ ¦ BURSA ¦ OSMANGAZİ ¦ TAŞRA ¦ · ¦ · ¦ 2 ¦ 4463 | 8 | 301016065 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / BURSA / TAŞRA ¦ BÜRO PERSONELİ ¦ 2 ¦ 2 ¦ 0 ¦ 72,65709 ¦ 74,05684 | SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / SÖZLEŞMELİ PERSONEL / BÜRO PERSONELİ / BURSA / OSMANGAZİ / birim — / TAŞRA / adet 2 / nitelik 4463 / yer 2 / min 72,65709 / max 74,05684 | 12/12 | Eşleşti |
| 9 | 301017059 | Lisans | 2026/1 | 13 | 301017059 ¦ 75104 ¦ TÜRKİYE ELEKTRİK DAĞITIM A.Ş. GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ AVUKAT ¦ ERZURUM ¦ MERKEZ ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4419 7205 7257 7361 | 12 | 301017059 ¦ TÜRKİYE ELEKTRİK DAĞITIM A.Ş. GENEL MÜDÜRLÜĞÜ / ERZURUM / TAŞRA ¦ AVUKAT ¦ 1 ¦ 1 ¦ 0 ¦ 90,62587 ¦ 90,62587 | TÜRKİYE ELEKTRİK DAĞITIM A.Ş. GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / AVUKAT / ERZURUM / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4419 7205 7257 7361 / yer 1 / min 90,62587 / max 90,62587 | 12/12 | Eşleşti |
| 10 | 301017759 | Lisans | 2026/1 | 17 | 301017759 ¦ 76019 ¦ ULAŞTIRMA VE ALTYAPI BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ ANKARA ¦ · ¦ MERKEZ ¦ · ¦ · ¦ 1 ¦ 4799 | 14 | 301017759 ¦ ULAŞTIRMA VE ALTYAPI BAKANLIĞI / ANKARA / MERKEZ ¦ MÜHENDİS ¦ 1 ¦ 1 ¦ 0 ¦ 88,45414 ¦ 88,45414 | ULAŞTIRMA VE ALTYAPI BAKANLIĞI / SÖZLEŞMELİ PERSONEL / MÜHENDİS / ANKARA / — / birim — / MERKEZ / adet 1 / nitelik 4799 / yer 1 / min 88,45414 / max 88,45414 | 12/12 | Eşleşti |
| 11 | 302010430 | Lisans | 2026/2 | 3 | 302010430 ¦ 76435 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ AVUKAT ¦ YOZGAT ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4419 7205 7361 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / AVUKAT / YOZGAT / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4419 7205 7361 / yer — / min — / max — | 12/12 | Eşleşti |
| 12 | 302010486 | Lisans | 2026/2 | 3 | 302010486 ¦ 76763 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ BÜRO PERSONELİ ¦ DÜZCE ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4421 4429 4431 4449 4459 4503 4507 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / BÜRO PERSONELİ / DÜZCE / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4421 4429 4431 4449 4459 4503 4507 / yer — / min — / max — | 12/12 | Eşleşti |
| 13 | 302010969 | Lisans | 2026/2 | 7 | 302010969 ¦ 76466 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ BAYBURT ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4681 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / MÜHENDİS / BAYBURT / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4681 / yer — / min — / max — | 12/12 | Eşleşti |
| 14 | 302011298 | Lisans | 2026/2 | 10 | 302011298 ¦ 76512 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ KARS ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4685 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / MÜHENDİS / KARS / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4685 / yer — / min — / max — | 12/12 | Eşleşti |
| 15 | 302011557 | Lisans | 2026/2 | 12 | 302011557 ¦ 76550 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ OSMANİYE ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4669 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / MÜHENDİS / OSMANİYE / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4669 / yer — / min — / max — | 12/12 | Eşleşti |
| 16 | 302011578 | Lisans | 2026/2 | 12 | 302011578 ¦ 76553 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ SAKARYA ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4669 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / MÜHENDİS / SAKARYA / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4669 / yer — / min — / max — | 12/12 | Eşleşti |
| 17 | 302011788 | Lisans | 2026/2 | 13 | 302011788 ¦ 76583 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ ZONGULDAK ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4669 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / MÜHENDİS / ZONGULDAK / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4669 / yer — / min — / max — | 12/12 | Eşleşti |
| 18 | 302012446 | Lisans | 2026/2 | 19 | 302012446 ¦ 76382 ¦ DEVLET SU İŞLERİ GENEL MÜDÜRLÜĞÜ ¦ SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ KAYSERİ ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4669 7257 | — | — | DEVLET SU İŞLERİ GENEL MÜDÜRLÜĞÜ / SÖZLEŞMELİ PERSONEL / MÜHENDİS / KAYSERİ / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 4669 7257 / yer — / min — / max — | 12/12 | Eşleşti |
| 19 | 302012740 | Lisans | 2026/2 | 21 | 302012740 ¦ 77535 ¦ ERCİYES ÜNİVERSİTESİ ¦ SÖZLEŞMELİ PERSONEL ¦ DİĞER SAĞLIK PERSONELİ ¦ KAYSERİ ¦ MERKEZ ¦ - ¦ MERKEZ ¦ · ¦ · ¦ 1 ¦ 4599 7334 | — | — | ERCİYES ÜNİVERSİTESİ / SÖZLEŞMELİ PERSONEL / DİĞER SAĞLIK PERSONELİ / KAYSERİ / MERKEZ / birim — / MERKEZ / adet 1 / nitelik 4599 7334 / yer — / min — / max — | 12/12 | Eşleşti |
| 20 | 302012887 | Lisans | 2026/2 | 22 | 302012887 ¦ 76922 ¦ ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ AVUKAT ¦ ESKİŞEHİR ¦ SEYİTGAZİ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 2 ¦ 4419 7205 7361 | — | — | ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / AVUKAT / ESKİŞEHİR / SEYİTGAZİ / birim — / TAŞRA / adet 2 / nitelik 4419 7205 7361 / yer — / min — / max — | 12/12 | Eşleşti |
| 21 | 302012922 | Lisans | 2026/2 | 23 | 302012922 ¦ 76892 ¦ ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ MEMUR ¦ ANKARA ¦ · ¦ - ¦ MERKEZ ¦ · ¦ · ¦ 1 ¦ 4421 | — | — | ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / MEMUR / ANKARA / — / birim — / MERKEZ / adet 1 / nitelik 4421 / yer — / min — / max — | 12/12 | Eşleşti |
| 22 | 302012985 | Lisans | 2026/2 | 23 | 302012985 ¦ 76937 ¦ ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ MEMUR ¦ KÜTAHYA ¦ EMET ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 4421 7300 | — | — | ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / MEMUR / KÜTAHYA / EMET / birim — / TAŞRA / adet 1 / nitelik 4421 7300 / yer — / min — / max — | 12/12 | Eşleşti |
| 23 | 302013804 | Lisans | 2026/2 | 29 | 302013804 ¦ 77584 ¦ T.C.DEVLET DEMİRYOLLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ HAREKET MEMURU ¦ AFYONKARAHİSAR ¦ İHSANİYE ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 1101 4437 4443 4480 4484 4485 4491 4517 4524 4525 4527 7257 7300 7327 7328 | — | — | T.C.DEVLET DEMİRYOLLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / HAREKET MEMURU / AFYONKARAHİSAR / İHSANİYE / birim — / TAŞRA / adet 1 / nitelik 1101 4437 4443 4480 4484 4485 4491 4517 4524 4525 4527 7257 7300 7327 7328 / yer — / min — / max — | 12/12 | Eşleşti |
| 24 | 302014063 | Lisans | 2026/2 | 32 | 302014063 ¦ 77709 ¦ T.C.DEVLET DEMİRYOLLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ MÜHENDİS ¦ ADANA ¦ POZANTI ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 2 ¦ 4611 7257 7300 7327 | — | — | T.C.DEVLET DEMİRYOLLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / MÜHENDİS / ADANA / POZANTI / birim — / TAŞRA / adet 2 / nitelik 4611 7257 7300 7327 / yer — / min — / max — | 12/12 | Eşleşti |
| 25 | 302015092 | Lisans | 2026/2 | 41 | 302015092 ¦ 77668 ¦ TİCARET BAKANLIĞI ¦ MEMUR ¦ TÜKETİCİ HAKEM HEYETİ RAPORTÖRÜ ¦ KAHRAMANMARAŞ ¦ TÜM İLÇELER ¦ - ¦ TAŞRA ¦ GİH ¦ 9 ¦ 1 ¦ 4419 4421 4426 4427 4429 4431 4453 4459 4465 4478 4484 4503 4507 4806 | — | — | TİCARET BAKANLIĞI / MEMUR / TÜKETİCİ HAKEM HEYETİ RAPORTÖRÜ / KAHRAMANMARAŞ / TÜM İLÇELER / birim — / TAŞRA / adet 1 / nitelik 4419 4421 4426 4427 4429 4431 4453 4459 4465 4478 4484 4503 4507 4806 / yer — / min — / max — | 12/12 | Eşleşti |
| 26 | 201011732 | Ön lisans | 2026/1 | 3 | 201011732 ¦ 75002 ¦ GELİR İDARESİ BAŞKANLIĞI ¦ MEMUR ¦ KORUMA VE GÜVENLİK GÖREVLİSİ ¦ İSTANBUL ¦ TÜM İLÇELER ¦ - ¦ TAŞRA ¦ GİH ¦ 10 ¦ 5 ¦ 1101 3389 6551 7304 7325 | 2 | 201011732 ¦ GELİR İDARESİ BAŞKANLIĞI / İSTANBUL / TAŞRA ¦ KORUMA VE GÜVENLİK GÖREVLİSİ ¦ 5 ¦ 5 ¦ 0 ¦ 69,78784 ¦ 72,57982 | GELİR İDARESİ BAŞKANLIĞI / MEMUR / KORUMA VE GÜVENLİK GÖREVLİSİ / İSTANBUL / TÜM İLÇELER / birim — / TAŞRA / adet 5 / nitelik 1101 3389 6551 7304 7325 / yer 5 / min 69,78784 / max 72,57982 | 12/12 | Eşleşti |
| 27 | 201012152 | Ön lisans | 2026/1 | 4 | 201012152 ¦ 76034 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ DESTEK PERSONELİ ¦ EDİRNE ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3222 7348 | 4 | 201012152 ¦ SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / EDİRNE / TAŞRA ¦ DESTEK PERSONELİ ¦ 1 ¦ 1 ¦ 0 ¦ 79,39373 ¦ 79,39373 | SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / SÖZLEŞMELİ PERSONEL / DESTEK PERSONELİ / EDİRNE / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 3222 7348 / yer 1 / min 79,39373 / max 79,39373 | 12/12 | Eşleşti |
| 28 | 201012810 | Ön lisans | 2026/1 | 7 | 201012810 ¦ 76122 ¦ TAPU VE KADASTRO GENEL ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ BİTLİS ¦ MERKEZ ¦ BİTLİS TAPU MÜDÜRLÜĞÜ ¦ DÖNER SERMAYE ¦ · ¦ · ¦ 2 ¦ 3319 | 6 | 201012810 ¦ TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / BİTLİS / DÖNER SERMAYE ¦ TEKNİKER ¦ 2 ¦ 2 ¦ 0 ¦ 82,29766 ¦ 85,77036 | TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ (kurum adı puan tablosundan) / SÖZLEŞMELİ PERSONEL / TEKNİKER / BİTLİS / MERKEZ / birim BİTLİS TAPU MÜDÜRLÜĞÜ / DÖNER SERMAYE / adet 2 / nitelik 3319 / yer 2 / min 82,29766 / max 85,77036 | 12/12 | Eşleşti |
| 29 | 201012971 | Ön lisans | 2026/1 | 7 | 201012971 ¦ 76081 ¦ TAPU VE KADASTRO GENEL ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ ZONGULDAK ¦ EREĞLİ ¦ EREĞLİ TAPU MÜDÜRLÜĞÜ ¦ DÖNER SERMAYE ¦ · ¦ · ¦ 2 ¦ 3319 | 7 | 201012971 ¦ TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / ZONGULDAK / DÖNER SERMAYE ¦ TEKNİKER ¦ 2 ¦ 2 ¦ 0 ¦ 83,94347 ¦ 84,24150 | TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ (kurum adı puan tablosundan) / SÖZLEŞMELİ PERSONEL / TEKNİKER / ZONGULDAK / EREĞLİ / birim EREĞLİ TAPU MÜDÜRLÜĞÜ / DÖNER SERMAYE / adet 2 / nitelik 3319 / yer 2 / min 83,94347 / max 84,2415 | 12/12 | Eşleşti |
| 30 | 201013293 | Ön lisans | 2026/1 | 9 | 201013293 ¦ 76186 ¦ TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ KÜTAHYA ¦ MERKEZ ¦ KÜTAHYA TAPU MÜDÜRLÜĞÜ ¦ DÖNER SERMAYE ¦ · ¦ · ¦ 4 ¦ 3318 | 8 | 201013293 ¦ TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / KÜTAHYA / DÖNER SERMAYE ¦ TEKNİKER ¦ 4 ¦ 4 ¦ 0 ¦ 74,91999 ¦ 75,52370 | TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / SÖZLEŞMELİ PERSONEL / TEKNİKER / KÜTAHYA / MERKEZ / birim KÜTAHYA TAPU MÜDÜRLÜĞÜ / DÖNER SERMAYE / adet 4 / nitelik 3318 / yer 4 / min 74,91999 / max 75,5237 | 12/12 | Eşleşti |
| 31 | 202010899 | Ön lisans | 2026/2 | 5 | 202010899 ¦ 76710 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ BÜRO PERSONELİ ¦ ORDU ¦ AKKUŞ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3163 3181 3301 7257 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / BÜRO PERSONELİ / ORDU / AKKUŞ / birim — / TAŞRA / adet 1 / nitelik 3163 3181 3301 7257 / yer — / min — / max — | 12/12 | Eşleşti |
| 32 | 202011081 | Ön lisans | 2026/2 | 6 | 202011081 ¦ 76742 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ BÜRO PERSONELİ ¦ VAN ¦ SARAY ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3163 3181 3301 7257 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / BÜRO PERSONELİ / VAN / SARAY / birim — / TAŞRA / adet 1 / nitelik 3163 3181 3301 7257 / yer — / min — / max — | 12/12 | Eşleşti |
| 33 | 202011123 | Ön lisans | 2026/2 | 6 | 202011123 ¦ 76766 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ DESTEK PERSONELİ ¦ GAZİANTEP ¦ MERKEZ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3222 7348 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / DESTEK PERSONELİ / GAZİANTEP / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 3222 7348 / yer — / min — / max — | 12/12 | Eşleşti |
| 34 | 202011424 | Ön lisans | 2026/2 | 8 | 202011424 ¦ 76820 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ KAHRAMANMARAŞ ¦ NURHAK ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3319 7257 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / TEKNİKER / KAHRAMANMARAŞ / NURHAK / birim — / TAŞRA / adet 1 / nitelik 3319 7257 / yer — / min — / max — | 12/12 | Eşleşti |
| 35 | 202011501 | Ön lisans | 2026/2 | 8 | 202011501 ¦ 76815 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ KONYA ¦ CİHANBEYLİ ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3319 7257 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / TEKNİKER / KONYA / CİHANBEYLİ / birim — / TAŞRA / adet 1 / nitelik 3319 7257 / yer — / min — / max — | 12/12 | Eşleşti |
| 36 | 202011599 | Ön lisans | 2026/2 | 9 | 202011599 ¦ 76830 ¦ ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ SİNOP ¦ DURAĞAN ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3319 7257 | — | — | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / SÖZLEŞMELİ PERSONEL / TEKNİKER / SİNOP / DURAĞAN / birim — / TAŞRA / adet 1 / nitelik 3319 7257 / yer — / min — / max — | 12/12 | Eşleşti |
| 37 | 202012551 | Ön lisans | 2026/2 | 14 | 202012551 ¦ 78316 ¦ ÖZELLEŞTİRME İDARESİ BAŞKANLIĞI ¦ MEMUR ¦ TEKNİKER ¦ ANKARA ¦ · ¦ - ¦ MERKEZ ¦ TH ¦ 9 ¦ 1 ¦ 3247 3252 | — | — | ÖZELLEŞTİRME İDARESİ BAŞKANLIĞI / MEMUR / TEKNİKER / ANKARA / — / birim — / MERKEZ / adet 1 / nitelik 3247 3252 / yer — / min — / max — | 12/12 | Eşleşti |
| 38 | 202012761 | Ön lisans | 2026/2 | 15 | 202012761 ¦ 77442 ¦ T.C.DEVLET DEMİRYOLLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ ANKARA ¦ YENİMAHALLE ¦ - ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3225 7300 7327 | — | — | T.C.DEVLET DEMİRYOLLARI İŞLETMESİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / TEKNİKER / ANKARA / YENİMAHALLE / birim — / TAŞRA / adet 1 / nitelik 3225 7300 7327 / yer — / min — / max — | 12/12 | Eşleşti |
| 39 | 202012971 | Ön lisans | 2026/2 | 16 | 202012971 ¦ 77928 ¦ TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ İSTANBUL ¦ BAHÇELİEVLER ¦ BAHÇELİEVLER TAPU MÜDÜRLÜĞÜ ¦ DÖNER SERMAYE ¦ · ¦ · ¦ 6 ¦ 3318 | — | — | TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / SÖZLEŞMELİ PERSONEL / TEKNİKER / İSTANBUL / BAHÇELİEVLER / birim BAHÇELİEVLER TAPU MÜDÜRLÜĞÜ / DÖNER SERMAYE / adet 6 / nitelik 3318 / yer — / min — / max — | 12/12 | Eşleşti |
| 40 | 202013111 | Ön lisans | 2026/2 | 17 | 202013111 ¦ 78010 ¦ TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ KONYA ¦ CİHANBEYLİ ¦ CİHANBEYLİ TAPU MÜDÜRLÜĞÜ ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3318 | — | — | TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / SÖZLEŞMELİ PERSONEL / TEKNİKER / KONYA / CİHANBEYLİ / birim CİHANBEYLİ TAPU MÜDÜRLÜĞÜ / TAŞRA / adet 1 / nitelik 3318 / yer — / min — / max — | 12/12 | Eşleşti |
| 41 | 202014126 | Ön lisans | 2026/2 | 23 | 202014126 ¦ 78033 ¦ TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ ¦ SÖZLEŞMELİ PERSONEL ¦ TEKNİKER ¦ SAMSUN ¦ TEKKEKÖY ¦ TEKKEKÖY TAPU MÜDÜRLÜĞÜ ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 3318 | — | — | TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / SÖZLEŞMELİ PERSONEL / TEKNİKER / SAMSUN / TEKKEKÖY / birim TEKKEKÖY TAPU MÜDÜRLÜĞÜ / TAŞRA / adet 1 / nitelik 3318 / yer — / min — / max — | 12/12 | Eşleşti |
| 42 | 202014406 | Ön lisans | 2026/2 | 24 | 202014406 ¦ 76246 ¦ TÜRKİYE HUDUT VE SAHİLLER SAĞLIK GENEL MÜDÜRLÜĞÜ ¦ MEMUR ¦ TEKNİKER ¦ İSTANBUL ¦ · ¦ - ¦ MERKEZ ¦ TH ¦ 9 ¦ 1 ¦ 3366 | — | — | TÜRKİYE HUDUT VE SAHİLLER SAĞLIK GENEL MÜDÜRLÜĞÜ / MEMUR / TEKNİKER / İSTANBUL / — / birim — / MERKEZ / adet 1 / nitelik 3366 / yer — / min — / max — | 12/12 | Eşleşti |
| 43 | 101011886 | Ortaöğretim | 2026/1 | 2 | 101011886 ¦ 75013 ¦ GELİR İDARESİ BAŞKANLIĞI ¦ MEMUR ¦ TEKNİSYEN ¦ ANKARA ¦ TÜM İLÇELER ¦ TAŞRA ¦ TH ¦ 9 ¦ 2 ¦ 2071 7325 | 1 | 101011886 ¦ GELİR İDARESİ BAŞKANLIĞI / ANKARA / TAŞRA ¦ TEKNİSYEN ¦ 2 ¦ 2 ¦ 0 ¦ 74,90708 ¦ 75,19199 | GELİR İDARESİ BAŞKANLIĞI / MEMUR / TEKNİSYEN / ANKARA / TÜM İLÇELER / birim — / TAŞRA / adet 2 / nitelik 2071 7325 / yer 2 / min 74,90708 / max 75,19199 | 12/12 | Eşleşti |
| 44 | 101012299 | Ortaöğretim | 2026/1 | 4 | 101012299 ¦ 75683 ¦ TARIM İŞLETMELERİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ TEKNİSYEN ¦ KIRŞEHİR ¦ BOZTEPE ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 2061 7248 7257 | 3 | 101012299 ¦ TARIM İŞLETMELERİ GENEL MÜDÜRLÜĞÜ / KIRŞEHİR / TAŞRA ¦ TEKNİSYEN ¦ 1 ¦ 1 ¦ 0 ¦ 82,81420 ¦ 82,81420 | TARIM İŞLETMELERİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / TEKNİSYEN / KIRŞEHİR / BOZTEPE / birim — / TAŞRA / adet 1 / nitelik 2061 7248 7257 / yer 1 / min 82,8142 / max 82,8142 | 12/12 | Eşleşti |
| 45 | 101012334 | Ortaöğretim | 2026/1 | 4 | 101012334 ¦ 75381 ¦ TARIM İŞLETMELERİ GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ VETERİNER SAĞLIK TEKNİSYENİ ¦ AKSARAY ¦ MERKEZ ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 2047 | 3 | 101012334 ¦ TARIM İŞLETMELERİ GENEL MÜDÜRLÜĞÜ / AKSARAY / TAŞRA ¦ VETERİNER SAĞLIK TEKNİSYENİ ¦ 1 ¦ 1 ¦ 0 ¦ 77,29443 ¦ 77,29443 | TARIM İŞLETMELERİ GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / VETERİNER SAĞLIK TEKNİSYENİ / AKSARAY / MERKEZ / birim — / TAŞRA / adet 1 / nitelik 2047 / yer 1 / min 77,29443 / max 77,29443 | 12/12 | Eşleşti |
| 46 | 101012579 | Ortaöğretim | 2026/1 | 6 | 101012579 ¦ 75987 ¦ ULAŞTIRMA VE ALTYAPI BAKANLIĞI ¦ SÖZLEŞMELİ PERSONEL ¦ DESTEK PERSONELİ ¦ ANKARA ¦ · ¦ MERKEZ ¦ · ¦ · ¦ 4 ¦ 2001 6262 7348 | 4 | 101012579 ¦ ULAŞTIRMA VE ALTYAPI BAKANLIĞI / ANKARA / MERKEZ ¦ DESTEK PERSONELİ ¦ 4 ¦ 4 ¦ 0 ¦ 90,86102 ¦ 91,86479 | ULAŞTIRMA VE ALTYAPI BAKANLIĞI / SÖZLEŞMELİ PERSONEL / DESTEK PERSONELİ / ANKARA / — / birim — / MERKEZ / adet 4 / nitelik 2001 6262 7348 / yer 4 / min 90,86102 / max 91,86479 | 12/12 | Eşleşti |
| 47 | 101012642 | Ortaöğretim | 2026/1 | 6 | 101012642 ¦ 75160 ¦ UŞAK İL ÖZEL İDARESİ ¦ MEMUR ¦ ŞOFÖR ¦ UŞAK ¦ MERKEZ ¦ MERKEZ ¦ GİH ¦ 12 ¦ 4 ¦ 2001 6511 7302 | 4 | 101012642 ¦ UŞAK İL ÖZEL İDARESİ / UŞAK / MERKEZ ¦ ŞOFÖR ¦ 4 ¦ 4 ¦ 0 ¦ 86,54820 ¦ 88,39130 | UŞAK İL ÖZEL İDARESİ / MEMUR / ŞOFÖR / UŞAK / MERKEZ / birim — / MERKEZ / adet 4 / nitelik 2001 6511 7302 / yer 4 / min 86,5482 / max 88,3913 | 12/12 | Eşleşti |
| 48 | 102010325 | Ortaöğretim | 2026/2 | 1 | 102010325 ¦ 78267 ¦ DEVLET DEMİRYOLLARI TAŞIMACILIK A.Ş GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ TEKNİSYEN ¦ ELAZIĞ ¦ TÜM İLÇELER ¦ TAŞRA ¦ · ¦ · ¦ 1 ¦ 2086 7300 7368 | — | — | DEVLET DEMİRYOLLARI TAŞIMACILIK A.Ş GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / TEKNİSYEN / ELAZIĞ / TÜM İLÇELER / birim — / TAŞRA / adet 1 / nitelik 2086 7300 7368 / yer — / min — / max — | 12/12 | Eşleşti |
| 49 | 102010437 | Ortaöğretim | 2026/2 | 1 | 102010437 ¦ 78223 ¦ DEVLET DEMİRYOLLARI TAŞIMACILIK A.Ş GENEL MÜDÜRLÜĞÜ ¦ KİT SÖZLEŞMELİ PERSONEL ¦ VAGON TEKNİSYENİ ¦ ELAZIĞ ¦ TÜM İLÇELER ¦ TAŞRA ¦ · ¦ · ¦ 2 ¦ 2086 7300 7368 | — | — | DEVLET DEMİRYOLLARI TAŞIMACILIK A.Ş GENEL MÜDÜRLÜĞÜ / KİT SÖZLEŞMELİ PERSONEL / VAGON TEKNİSYENİ / ELAZIĞ / TÜM İLÇELER / birim — / TAŞRA / adet 2 / nitelik 2086 7300 7368 / yer — / min — / max — | 12/12 | Eşleşti |
| 50 | 102010773 | Ortaöğretim | 2026/2 | 2 | 102010773 ¦ 77561 ¦ ERCİYES ÜNİVERSİTESİ ¦ SÖZLEŞMELİ PERSONEL ¦ DESTEK PERSONELİ ¦ KAYSERİ ¦ MERKEZ ¦ MERKEZ ¦ · ¦ · ¦ 10 ¦ 2001 6262 7248 7257 7300 7348 | — | — | ERCİYES ÜNİVERSİTESİ / SÖZLEŞMELİ PERSONEL / DESTEK PERSONELİ / KAYSERİ / MERKEZ / birim — / MERKEZ / adet 10 / nitelik 2001 6262 7248 7257 7300 7348 / yer — / min — / max — | 12/12 | Eşleşti |


## Nitelik sözlüğü metinleri

Karşılaştırma tam metin eşitliğiyle yapıldı (bağımsız okuyucuda hücre içindeki satırlar tek boşlukla birleştirilir, fazla boşluk teke indirilir). Son durumda 2.410 kodun **2.410'u birebir aynı**.

İlk doğrulamada 12 kayıtta iki sözcük arasındaki boşluk kayıptı (harf kaybı, heceleme tiresi birleşmesi veya İ/ı sorunu yoktu). Nedeni: PDF'te bu satırlarda “mezun” ile “olmak.” ayrı metin parçalarıdır ve aralarında boşluk karakteri kodlanmamıştır, yalnızca görsel boşluk vardır (ör. 2026/2 lisans sözlüğü s. 2, kod 4035: “mezun” x = 72,0–94,0; “olmak.” x = 96,2–118,3). `find_tables().extract()` karakterleri boşluksuz birleştiriyordu.

Düzeltme (`parse_and_build.py`, `bosluk_ekle`): hücre metni ayrıca hücre kutusundaki sözcük kutularından kurulur (yalnızca ortası hücrede olan sözcükler); iki metnin harfleri birebir aynıysa sözcük aralıkları boşluk olarak eklenir, tire, eğik çizgi ve parantezden sonra eklenmez. Harfler farklıysa metne dokunulmaz.

| Dönem | Kod | Düzeltmeden önce | Şimdi (PDF'te görünen) |
|---|---|---|---|
| 2026/2 | 4035, 4275, 4465, 4493, 4578, 4597, 4853 | …birinden mezunolmak. | …birinden mezun olmak. |
| 2026/2 | 4301 | …lisans programındanmezunolmak | …lisans programından mezun olmak |
| 2026/2 | 4621 | …programlarının birindenmezunolmak | …programlarının birinden mezun olmak |
| 2026/2 | 4703 | …birinden mezunolmak | …birinden mezun olmak |
| 2026/2 | 4709 | …programlarının birindenmezunolmak. | …programlarının birinden mezun olmak. |
| 2026/1 | 3167 | …önlisans programlarınınbirindenmezunolmak. | …önlisans programlarının birinden mezun olmak. |

## Kesik basılmış kurum adları

2026/1 ön lisans kadro tablosunda, satırı tek satır yüksekliğinde olan bazı kadrolarda kurum adının ikinci satırı PDF'te basılmamıştır (ör. s. 7, kadro 201012810: kurum hücresinde yalnızca “TAPU VE KADASTRO GENEL”). Aynı kodun 2026/1 puan tablosundaki satırı tam adı verir (“TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / BİTLİS / DÖNER SERMAYE”). Kesik ad, iki dönemin eşleştirilmesini de bozuyordu (2026/2 tablosunda ad tamdır).

Kural (iki okuyucuda ayrı ayrı uygulanır): puan tablosundaki kurum adı, kadro tablosundaki adla başlıyor ve daha uzunsa resmî tam ad kullanılır. Etkilenen 74 kayıt: TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ 66, ELEKTRİK ÜRETİM A.Ş. GENEL MÜDÜRLÜĞÜ 4, ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ 2, NEVŞEHİR HACI BEKTAŞ VELİ ÜNİVERSİTESİ 2. Diğer hiçbir alan değişmedi. 2026/2 için puan tablosu yoktur; 2026/2'de başka bir kurum adının öneki olan kurum adı kalmadı (denetlendi).

Ek gözlem: ortaöğretim sözlüğünde aynı kod her alan/dal satırında yinelenir; 2026/2 kodu 2055 için sayfa 4'teki sonraki yinelemelerde hücre sınırı farklı düşüyor. Yayımlanan metin ilk (tam) okumadır ve PDF ile aynıdır.

Kadro ve puan alanlarında aynı türden boşluk kaybı bulunmadı (0 fark).

## “≈” yaklaşık referans oranları (`src/lib/veri.ts`)

`veri.ts` 2026/2 kadrosu için 2026/1 sonuçlarını sırayla şu anahtarlarla arar:

1. `kurum|unvan|il|sıralı öğrenim kodları|ilçe` (aynı ilçede aynı bölüm kodlu kadro),
2. `kurum|unvan|il|sıralı öğrenim kodları`,
3. bulamazsa `kurum|unvan|il` ve sonucu “yaklaşık” (≈) işaretler.

1 ve 2 yalnızca kadronun öğrenim kodlarının sözlük metni iki dönemde aynıysa (boşluk ve sondaki nokta yok sayılarak) kullanılır; kod numarası aynı kalıp anlamı değişmişse (ör. 2071, 3315) tam eşleşme sayılmaz. Aynı anahtara birden çok 2026/1 satırı düşerse en küçük puanların en küçüğü (`min`), en büyüklerin en büyüğü (`max`), satır sayısı (`kadro`) ve boş kalan satır sayısı (`bos`) birleştirilir.

Son durum (düzeltilmiş veri ve yukarıdaki sıra):

| Düzey | 2026/2 kadro | Aynı ilçe + bölüm kodu | Aynı bölüm kodu | ≈ (yaklaşık) | Referans yok |
|---|---|---|---|---|---|
| Lisans | 982 | 184 | 28 | 91 | 679 |
| Ön lisans | 656 | 117 | 56 | 92 | 391 |
| Ortaöğretim | 184 | 40 | 0 | 19 | 125 |
| **Toplam** | **1.822** | **341** | **84** | **202** | **1.195** |

İlk ölçümle karşılaştırma: tam eşleşme 409 → 425, ≈ 182 → 202, referans yok 1.231 → 1.195. Ön lisansta kesik kurum adlarının tamamlanmasıyla 36 kadro referans kazandı (17'si tam, 19'u ≈; Tapu Kadastro teknikerlerinde iki dönemin bölüm kodu farklı: 3318 ↔ 3319). Ortaöğretimde 1 kadro, kodu 2071'in metni değiştiği için tamdan ≈'ye geçti. Referanslı kadrolar içinde ≈ payı %30,8'den %32,2'ye çıktı; bu artış, daha önce hiç referansı olmayan kadroların referans kazanmasından ve anlam denetiminin daha katı olmasındandır. Aşağıdaki sınıflandırma ilk ölçüme aittir ve nedenler değişmedi: ≈ satırlarını doğruluktan ödün vermeden tam eşleşmeye çevirecek bir kural yoktur.

### ≈ neden oluşuyor (182 satırın tamamı sınıflandırıldı)

| Neden | Lisans | Ön lisans | Ortaöğretim |
|---|---|---|---|
| Öğrenim kodları tamamen farklı (başka bölüm/alan) | 74 | 70 | 4 |
| 2026/2 kod kümesi 2026/1'inkinin üst kümesi (daha çok bölüm kabul ediliyor) | 7 | 2 | 14 |
| 2026/2 kod kümesi 2026/1'inkinin alt kümesi | 4 | 1 | 0 |
| Kısmi örtüşme | 6 | 0 | 0 |
| Kod numarası farklı ama sözlük metni aynı | 0 | 0 | 0 |
| Kurum/unvan yazım, boşluk, noktalama farkı | 0 | 0 | 0 |
| Kod sırası farkı (zaten sıralanıyor) / öğrenim dışı kod farkı (anahtara girmiyor) | 0 | 0 | 0 |

Örnekler (tohum 20261221 ile seçilmiş): TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ / TEKNİKER (2026/2'de 3318, 2026/1'de 3319 veya tersi; iki ayrı önlisans alanı), ETİ MADEN İŞLETMELERİ / MÜHENDİS / ANKARA (4531 ↔ 4561, 4677, 4703), TOPRAK MAHSULLERİ OFİSİ / TEKNİSYEN (2026/2: 2061 + 2119, 2026/1: yalnız 2061), TARIM İŞLETMELERİ / ANBAR MEMURU / KIRŞEHİR (4429 + 4431 + 4503 ↔ 4431).

**Sonuç:** Boşluk, noktalama, `A.Ş`/`A.Ş.` gibi normalleştirmeler hem ≈ satırlarında hem “referans yok” satırlarında **0** dönüşüm sağlıyor; iki dönemde kurum ve unvan adları birebir aynı yazılmış. ≈ satırlarının 148'i gerçekten başka bölüm için açılmış kadro olduğundan bunları “tam” saymak doğru olmaz. Doğruluktan ödün vermeden ≈ → tam dönüştürecek bir normalleştirme kuralı bulunamadı.

“Referans yok” satırlarının çoğu, kurumun o il/unvanda 2026/1'de kadro açmamasından kaynaklanıyor (aynı kurum + unvan başka ilde: lisans 166, ön lisans 111, ortaöğretim 29; aynı kurum + il, başka unvan: 110 / 24 / 12). Bunlar referans olarak gösterilmemeli.

### Aynı anahtara birden çok 2026/1 satırı düştüğünde

- Tam anahtarı birden çok 2026/1 satırına giden 2026/2 kadrosu: lisans 31, ön lisans 61, ortaöğretim 6. Bu satırların **hepsinde** 2026/1 satırları farklı ilçelerdedir ve en küçük puanları farklıdır (fark en çok 9,017 / 4,941 / 2,708 puan; ortalama 2,226 / 1,916 / 1,901). Ortaöğretimde 3'ünde öğrenim dışı şartlar (ör. cinsiyet, sertifika) da farklıdır.
- `veri.ts` bu durumda en düşük `min`'i alır. Bu, “bu kurum-unvan-il-bölüm için geçen dönem yerleşilen en düşük puan” olarak doğrudur, ancak kadronun kendi ilçesindeki eşiği olduğu söylenemez. Boş kalan (min = null) satır bu gruplarda yok (2026/1'de yalnızca 1 lisans satırı boş kalmış), bu yüzden “boş kadro eşiği düşürür” sorunu şu an oluşmuyor; `bos` sayacı bu durumu zaten taşıyor.
- ≈ satırlarının lisansta 44/91, ön lisansta 42/73, ortaöğretimde 10/18'inde ≈ grubu birden çok 2026/1 satırını (çoğunlukla farklı bölümleri) birleştirir.

### Uygulanan iyileştirmeler

1. **İlçeli ilk kademe** uygulandı: çok satırlı tam eşleşmelerin çoğu artık kadronun kendi ilçesindeki geçen dönem değerini gösterir. Arayüz bu durumda “aynı kurum, unvan, il, ilçe ve bölüm kodlu kadrolar” yazar.
2. **Kod anlamı denetimi** uygulandı: öğrenim kodlarının metni iki dönemde farklıysa eşleşme ≈ olur (2071 ve 3315; 4703'teki fark yalnızca sondaki nokta olduğundan sayılmaz).
3. Boşluk, noktalama ve `A.Ş.` normalleştirmesi 0 kazanç sağladığı için eklenmedi.
4. Üst küme, alt küme ve kısmi örtüşme satırları ≈ olarak kaldı.

## 2025/2 dönemi: sonuç dosyası, kadro tablosu ve nitelik kodları

Kaynak: `data/raw/kpss_2025-2_{lisans,onlisans,ortaogretim}_minmax.pdf` (ÖSYM asıl adları `minmaxlisans07012026.pdf`, `minmaxonl07012026.pdf`, `minmaxort07012025.pdf`; sha256 değerleri `data/raw/manifest.json` içinde). Ortaöğretim dosyasının adında 2025 yazmasına karşın PDF oluşturma tarihi 2026-01-06'dır (lisans ve ön lisans dosyalarıyla aynı gün), kod serisi /2 dönemidir (102…) ve 2025/2 tercih kılavuzunun TCDD Taşımacılık “Vagon Teknisyeni” özel notu dosyadaki kadrolarla örtüşür; bu yüzden 2025/2 olarak kullanıldı. Bu karar kadro tablosuyla kesinleşti: `kpss2025-2_tablo_ortaogretim.pdf` içindeki 248 kodun 248'i sonuç dosyasındadır; unvan, il ve kadro adedi de 248 kaydın tümünde aynıdır.

| Denetim | Karşılaştırılan | Fark |
|---|---|---|
| Ana okuyucu: tablo bulucu ile satır metni (`scores()`) | 1.808 kayıt; kontenjan, yerleşen, en küçük, en büyük | **0** (`parse_and_build.py` farkta durur) |
| Ana okuyucu ile bağımsız okuyucu (sözcük kutuları) | 1.808 kayıt, 16.272 alan (kurum, il, teşkilat, unvan, kontenjan, yerleşen, boş, en küçük, en büyük) | **0** |
| 2025/2 kadro tablosu ile sonuç dosyası (`parse_and_build.py`) | 990 + 570 + 248 kod; unvan, il, adet | **0** |
| 2025/2 kadro tablosu, ana okuyucu ile bağımsız okuyucu | 1.808 kayıt, 9.040 alan (ilçe, nitelik kodları, unvan, il, adet) | **0** |
| 2025/2 nitelik sözlüğü, iki okuyucu | 935 kod metni | **0** |
| Yerleşen + boş = kontenjan, puanlar 50–100 (`validate_data.py`) | 990 + 570 + 248 | **0** |

Sonuç dosyasında bölüm (nitelik) kodu yoktur; ilçe ve nitelik kodları aynı kodlu kadro tablosu satırından alınır. Eşleşme sırası: (1) kurum, unvan, il, ilçe ve öğrenim kodları; (2) ilçe dışında aynısı; (3) yalnızca kurum, unvan, il (arayüzde “≈”). İlk iki basamak, öğrenim kodlarının sözlük metni iki dönemde de aynıysa kullanılır. Kurum adlarındaki yazım farkları yok sayılır. Aynı anahtara birden çok satır düşerse en küçüklerin en küçüğü gösterilir. Diğer şart kodları (1xxx, 6xxx, 7xxx) eşleşmede kullanılmaz; 2025/2 özel koşul listesi arşivde yoktur.

| Düzey | Dönem | Kadro | İlçe + bölüm kodu | Bölüm kodu | ≈ kurum, unvan, il | Karşılığı yok |
|---|---|---|---|---|---|---|
| Lisans | 2026/2 | 982 | 215 | 25 | 159 | 583 |
| Lisans | 2026/1 | 555 | 108 | 25 | 67 | 355 |
| Ön lisans | 2026/2 | 656 | 41 | 46 | 32 | 537 |
| Ön lisans | 2026/1 | 410 | 76 | 25 | 17 | 292 |
| Ortaöğretim | 2026/2 | 184 | 55 | 4 | 7 | 118 |
| Ortaöğretim | 2026/1 | 141 | 47 | 2 | 16 | 76 |

### 10 rastgele 2025/2 kaydı (tohum 20261221)

| Kod | Düzey | Sayfa | Ham PDF satırı (bağımsız okuyucu) | Yayımlanan (`onceki_*.json`) | Sonuç |
|---|---|---|---|---|---|
| 302010773 | Lisans | 3 | 302010773 · ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / KARAMAN / TAŞRA · MİMAR · 1 · 1 · 0 · 90,34785 · 90,34785 | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / KARAMAN / TAŞRA / MİMAR / 1 / 1 / 0 / 90.34785 / 90.34785 | Eşleşti |
| 302011053 | Lisans | 4 | 302011053 · ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / ARTVİN / TAŞRA · MÜHENDİS · 1 · 1 · 0 · 83,83631 · 83,83631 | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / ARTVİN / TAŞRA / MÜHENDİS / 1 / 1 / 0 / 83.83631 / 83.83631 | Eşleşti |
| 302011109 | Lisans | 4 | 302011109 · ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / BARTIN / TAŞRA · MÜHENDİS · 1 · 1 · 0 · 81,09132 · 81,09132 | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / BARTIN / TAŞRA / MÜHENDİS / 1 / 1 / 0 / 81.09132 / 81.09132 | Eşleşti |
| 302011984 | Lisans | 7 | 302011984 · ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / MUŞ / TAŞRA · MÜHENDİS · 1 · 1 · 0 · 73,44927 · 73,44927 | ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ BAKANLIĞI / MUŞ / TAŞRA / MÜHENDİS / 1 / 1 / 0 / 73.44927 / 73.44927 | Eşleşti |
| 302013454 | Lisans | 13 | 302013454 · DEVLET SU İŞLERİ GENEL MÜDÜRLÜĞÜ / SİVAS / TAŞRA · MÜHENDİS · 2 · 2 · 0 · 78,60489 · 78,83381 | DEVLET SU İŞLERİ GENEL MÜDÜRLÜĞÜ / SİVAS / TAŞRA / MÜHENDİS / 2 / 2 / 0 / 78.60489 / 78.83381 | Eşleşti |
| 302013482 | Lisans | 13 | 302013482 · DEVLET SU İŞLERİ GENEL MÜDÜRLÜĞÜ / TOKAT / TAŞRA · MÜHENDİS · 2 · 2 · 0 · 88,91386 · 90,53840 | DEVLET SU İŞLERİ GENEL MÜDÜRLÜĞÜ / TOKAT / TAŞRA / MÜHENDİS / 2 / 2 / 0 / 88.91386 / 90.5384 | Eşleşti |
| 302016499 | Lisans | 24 | 302016499 · TÜRKİYE İSTATİSTİK KURUMU BAŞKANLIĞI / MALATYA / TAŞRA · DİĞER TEKNİK HİZMET PERSONELİ · 1 · 1 · 0 · 74,28568 · 74,28568 | TÜRKİYE İSTATİSTİK KURUMU BAŞKANLIĞI / MALATYA / TAŞRA / DİĞER TEKNİK HİZMET PERSONELİ / 1 / 1 / 0 / 74.28568 / 74.28568 | Eşleşti |
| 202011207 | Ön lisans | 5 | 202011207 · ESKİŞEHİR OSMANGAZİ ÜNİVERSİTESİ / ESKİŞEHİR / MERKEZ · SAĞLIK TEKNİKERİ · 2 · 2 · 0 · 84,19667 · 84,31839 | ESKİŞEHİR OSMANGAZİ ÜNİVERSİTESİ / ESKİŞEHİR / MERKEZ / SAĞLIK TEKNİKERİ / 2 / 2 / 0 / 84.19667 / 84.31839 | Eşleşti |
| 202012887 | Ön lisans | 11 | 202012887 · SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / DENİZLİ / TAŞRA · KORUMA VE GÜVENLİK GÖREVLİSİ · 1 · 1 · 0 · 72,41139 · 72,41139 | SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / DENİZLİ / TAŞRA / KORUMA VE GÜVENLİK GÖREVLİSİ / 1 / 1 / 0 / 72.41139 / 72.41139 | Eşleşti |
| 202012943 | Ön lisans | 11 | 202012943 · SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / KAYSERİ / TAŞRA · KORUMA VE GÜVENLİK GÖREVLİSİ · 2 · 2 · 0 · 71,84263 · 72,76578 | SOSYAL GÜVENLİK KURUMU BAŞKANLIĞI / KAYSERİ / TAŞRA / KORUMA VE GÜVENLİK GÖREVLİSİ / 2 / 2 / 0 / 71.84263 / 72.76578 | Eşleşti |

## Sonuç

- Kadro ve puan verisi: iki bağımsız okuma arasında **0 fark** (2.928 kayıt, 40.992 alan). 50 rastgele kaydın 50'si eşleşti.
- Nitelik sözlüğü: 2.410 metnin **2.410'u** PDF ile aynı (12 eksik boşluk düzeltildi).
- Kesik basılmış 74 kurum adı, aynı kodun puan tablosundaki resmî tam adıyla tamamlandı.
- 2025/2: 1.808 kayıt (puan, ilçe, nitelik kodları) ve 935 kod metni, iki okuyucu arasında 0 fark; puanlarda 10 rastgele kaydın 10'u eşleşti.
- `npm run validate-data`: BAŞARILI. `py -I scripts/bagimsiz_dogrula.py`: çıkış kodu 0.
