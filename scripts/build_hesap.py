"""KPSS puan hesabı için resmî değerleri PDF'lerden okur ve hesap.json yazar.

Okunan kaynaklar (hepsi yerel arşivde; ağ isteği yok):
  * data/raw/sb/kpss2026_lisans_sayisal.pdf
      ÖSYM, "2026-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler", s. 2, Tablo 2
      "2026 KPSS Lisans (Genel Yetenek - Genel Kültür, Alan Bilgisi) Testlere Ait Sayısal Bilgiler":
      Genel Yetenek ve Genel Kültür satırlarından aday sayısı, soru sayısı, ham puan (net) ortalaması ve
      standart sapması. Tablonun dipnotu: "İlgili testte sınavı geçerli ve en az bir ham puan koşulunu
      sağlayan adaylar dikkate alınmıştır."
  * data/raw/sb/kpss2026_lisans_kilavuzu.pdf  (sayfa numaraları kılavuzun basılı numaralarıdır; PDF sırası +3)
      madde 3.1 (s. 16): Genel Yetenek (60) ve Genel Kültür (60)
      madde 3.10 (s. 22): "yanlış cevap sayısının dörtte biri" ve "en az 1 ham puanı (net)" kuralı
      Tablo-2 (s. 36): KPSSP3 = Genel Yetenek 0,50 + Genel Kültür 0,50
  Standart puanın ölçeği (ör. 50 + 10·z) hiçbir kaynakta yazmaz; betik bunu her çalıştırmada arar ve
  bulamazsa `spOlcegi: null` yazar. Bu yüzden arayüz standart değeri z = (net − ort) / ss olarak gösterir.

Kalibrasyon (isteğe bağlı): data/raw/sb/kalibrasyon.json
  Kılavuzdaki KPSS formülü ASP'ye göre, standart puan da z'ye göre doğrusal olduğundan (her testin standart
  puanının aynı doğrusal ölçekle hesaplandığı varsayımıyla) KPSS puanı = sabit + carpan · Σ w·z yazılabilir.
  sabit ve carpan, gerçek sonuç belgelerinden alınan örneklerle en küçük kareler yöntemiyle bulunur.
  Biçim (yalnızca gerçek ÖSYM sonuç belgelerinden; kimlik bilgisi yazılmaz):
    {
      "P3": [
        {"gy": {"d": 40, "y": 8}, "gk": {"d": 30, "y": 4}, "puan": 78.12345,
         "kaynak": "2026-KPSS Lisans sonuç belgesi, örnek 1"}
      ]
    }
  * Her test için {"d": doğru, "y": yanlış} (tam sayı, d + y ≤ soru) ya da {"net": 38.75} verilebilir.
  * "puan": sonuç belgesindeki KPSSP3 puanı, belgede yazdığı kadar ondalıkla.
  * Her iki testte net ≥ 1 olmalıdır (madde 3.10); aksi halde puan hesaplanmaz ve örnek reddedilir.
  * < 2 örnek: carpan/sabit null (100'lük puan gösterilmez).
  * 2 örnek: tam çözüm; artık denetimi yapılamaz (kalibrasyon.denetlendi = false).
  * ≥ 3 örnek: en büyük |artık| < 0,01 olmalı, değilse betik hata ile durur.

Çıktı: public/data/hesap.json ve data/processed/hesap.json (birebir aynı). Şema: src/lib/hesap.ts HesapVerisi.
"""
from __future__ import annotations

import datetime
import hashlib
import json
import pathlib
import re
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
SAYISAL = ROOT / "data/raw/sb/kpss2026_lisans_sayisal.pdf"
KILAVUZ = ROOT / "data/raw/sb/kpss2026_lisans_kilavuzu.pdf"
KALIBRASYON = ROOT / "data/raw/sb/kalibrasyon.json"
CIKTILAR = [ROOT / "public/data/hesap.json", ROOT / "data/processed/hesap.json"]

TABLO2_BASLIK = "Tablo 2. 2026 KPSS Lisans (Genel Yetenek - Genel Kültür, Alan Bilgisi) Testlere Ait Sayısal Bilgiler"
TABLO2_DIPNOT = "İlgili testte sınavı geçerli ve en az bir ham puan koşulunu sağlayan adaylar dikkate alınmıştır."
TEST_ETIKET = {"gy": "Genel Yetenek", "gk": "Genel Kültür"}
ARTIK_SINIRI = 0.01
# Kılavuzun basılı sayfa numarası = PDF sayfa sırası − 3 (kapak ve içindekiler)
KILAVUZ_SAYFA_FARKI = 3
# Standart puan ölçeğini anlatabilecek ifadeler: "50 + 10", "ortalaması 50", "standart sapması 10" vb.
OLCEK_DESEN = re.compile(r"50\s*\+\s*10|(?i:ortalamas[ıi]\s+50\b)|(?i:standart\s+sapmas[ıi]\s+10\b)|\bT[- ]?puan")


class OkumaHatasi(Exception):
    pass


def gerek(kosul: bool, mesaj: str) -> None:
    if not kosul:
        raise OkumaHatasi(mesaj)


def sayi_tr(s: str) -> float:
    """'1.583.435' → 1583435, '19,43895' → 19.43895"""
    s = s.strip()
    gerek(re.fullmatch(r"\d{1,3}(\.\d{3})*(,\d+)?", s) is not None, f"sayı biçimi tanınmadı: {s!r}")
    return float(s.replace(".", "").replace(",", "."))


def sha256(p: pathlib.Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def satirlar(sayfa) -> list[str]:
    return [x.strip() for x in sayfa.get_text("text").splitlines() if x.strip()]


def sayisal_oku() -> dict:
    """Tablo 2'den GY ve GK satırları (metin akışı yoluyla: get_text('text') satırları)."""
    d = pymupdf.open(SAYISAL)
    gerek(d.page_count == 2, f"sayısal PDF 2 sayfa olmalı, {d.page_count} bulundu")
    s = satirlar(d[1])
    duz = " ".join(s)
    gerek(TABLO2_BASLIK in duz, "Tablo 2 başlığı bulunamadı")
    gerek(TABLO2_DIPNOT in duz, "Tablo 2 dipnotu bulunamadı")
    # Sütun başlıklarının sırası: Ortalama (Doğru, Ham Puan), Standart Sapma (Doğru, Ham Puan)
    i = s.index("Ortalama")
    gerek(s[i:i + 9] == ["Ortalama", "Standart Sapma", "Test Adı", "Aday Sayısı", "Toplam", "Soru Sayısı",
                         "Doğru Sayısı", "Ham Puan", "Doğru Sayısı"] and s[i + 9] == "Ham Puan",
          f"Tablo 2 sütun başlıkları beklenen sırada değil: {s[i:i + 10]}")
    sonuc = {}
    for k, etiket in TEST_ETIKET.items():
        gerek(s.count(etiket) == 1, f"{etiket} satırı tek değil")
        j = s.index(etiket)
        h = s[j + 1:j + 7]
        aday, soru, d_ort, ham_ort, d_ss, ham_ss = (sayi_tr(x) for x in h)
        gerek(aday == int(aday) and soru == int(soru), f"{etiket}: aday/soru tam sayı değil")
        sonuc[k] = {"aday": int(aday), "soru": int(soru), "dogruOrt": d_ort, "ort": ham_ort, "dogruSs": d_ss, "ss": ham_ss}
    return sonuc


def kilavuz_oku() -> dict:
    d = pymupdf.open(KILAVUZ)
    sayfa = lambda basili: d[basili + KILAVUZ_SAYFA_FARKI - 1]
    # madde 3.1, s. 16
    s16 = " ".join(satirlar(sayfa(16)))
    gerek(s16.startswith("16 "), "kılavuz s. 16 sayfa numarası tutmuyor")
    m = re.search(r"Genel Yetenek \((\d+)\) ve Genel Kültür \((\d+)\)\s+(\d+)\s+(\d+)\s+dakika", s16)
    gerek(m is not None, "madde 3.1 tablosunda GY/GK soru sayıları bulunamadı")
    soru = {"gy": int(m.group(1)), "gk": int(m.group(2))}
    gerek(soru["gy"] + soru["gk"] == int(m.group(3)), "madde 3.1: GY + GK toplam soru ile tutmuyor")
    # madde 3.10, s. 22–23
    s22 = " ".join(satirlar(sayfa(22)))
    gerek(s22.startswith("22 ") and "3.10 DEĞERLENDİRME" in s22, "kılavuz s. 22'de madde 3.10 yok")
    gerek("doğru cevap sayısından yanlış cevap sayısının dörtte biri çıkarılarak ham puanlar bulunacak" in s22,
          "madde 3.10 'dörtte biri' cümlesi bulunamadı")
    gerek("bu puanların ortalama ve standart sapmaları kullanılarak standart puanlar hesaplanacaktır" in s22,
          "madde 3.10 standart puan cümlesi bulunamadı")
    gerek("en az 1 ham puanı (net) bulunmayan adaylar bu test için yapılacak hesaplamalara alınmayacaklar" in s22,
          "madde 3.10 'en az 1 net' kuralı bulunamadı")
    s23 = " ".join(satirlar(sayfa(23)))
    gerek(s23.startswith("23 ") and "B : ASP dağılımındaki en yüksek ASP" in s23, "kılavuz s. 23 kısaltmaları bulunamadı")
    # Tablo-2, s. 36: KPSSP3 satırı
    s36 = satirlar(sayfa(36))
    gerek(s36[0] == "36" and s36[1].startswith("TABLO-2 KPSS PUAN TÜRLERİ"), "kılavuz s. 36'da Tablo-2 yok")
    baslik = " ".join(s36[2:s36.index("KPSSP1")])
    gerek(re.match(r"KPSS PUAN TÜRÜ NO GENEL YETENEK GENEL KÜLTÜR HUKUK", baslik) is not None,
          f"Tablo-2 sütun sırası beklenmedik: {baslik[:60]}")
    # Satır düzeni: KPSSP3, ardından dolu hücreler soldan sağa; boş hücreler boşluk olarak atlanır.
    ham = [x.strip() for x in sayfa(36).get_text("text").splitlines()]
    a = ham.index("KPSSP3")
    b = ham.index("KPSSP4")
    dolu = [x for x in ham[a + 1:b] if x]
    gerek(dolu == ["0,50", "0,50"], f"KPSSP3 satırı beklenmedik: {dolu}")
    # İki dolu hücrenin ilk iki sütunda (GY, GK) olduğunu konumdan doğrula
    gy_x = gk_x = None
    for w in sayfa(36).get_text("words"):
        if w[4] == "YETENEK":
            gy_x = (w[0] + w[2]) / 2
        if w[4] == "KÜLTÜR":
            gk_x = (w[0] + w[2]) / 2
    p3 = [w for w in sayfa(36).get_text("words") if w[4] == "KPSSP3"][0]
    hucre = sorted((w for w in sayfa(36).get_text("words") if abs(w[1] - p3[1]) < 4 and w[4] == "0,50"), key=lambda w: w[0])
    gerek(len(hucre) == 2 and gy_x and gk_x and abs((hucre[0][0] + hucre[0][2]) / 2 - gy_x) < 20
          and abs((hucre[1][0] + hucre[1][2]) / 2 - gk_x) < 20, "KPSSP3 ağırlıkları GY/GK sütunlarına oturmuyor")
    agirlik = {"gy": 0.5, "gk": 0.5}
    return {"soru": soru, "agirlik": agirlik, "yanlisBoleni": 4, "enAzNet": 1}


def olcek_ara() -> list[str]:
    bulunan = []
    for p in (SAYISAL, KILAVUZ):
        for i, sayfa in enumerate(pymupdf.open(p)):
            for m in OLCEK_DESEN.finditer(sayfa.get_text("text")):
                bulunan.append(f"{p.name} PDF s. {i + 1}: {m.group(0)!r}")
    return bulunan


def z(net: float, t: dict) -> float:
    return (net - t["ort"]) / t["ss"]


def kalibrasyon(testler: dict, bolen: int, en_az: int) -> tuple[dict, dict]:
    """(olcek, kalibrasyon) döndürür. Dosya yoksa ya da <2 örnek varsa olcek null."""
    bos = ({"carpan": None, "sabit": None}, {"ornek": 0, "enBuyukArtik": None, "denetlendi": False, "dosya": None})
    if not KALIBRASYON.exists():
        return bos
    veri = json.loads(KALIBRASYON.read_text("utf-8"))
    gerek(isinstance(veri, dict) and set(veri) <= {"P3", "P93", "P94"}, "kalibrasyon.json: üst düzey anahtarlar P3/P93/P94 olmalı")
    ornekler = veri.get("P3") or []
    xs, ys = [], []
    for n, o in enumerate(ornekler, 1):
        gerek(isinstance(o.get("puan"), (int, float)) and 50 <= o["puan"] <= 100, f"kalibrasyon örnek {n}: puan 50–100 olmalı")
        gerek(isinstance(o.get("kaynak"), str) and o["kaynak"].strip(), f"kalibrasyon örnek {n}: kaynak boş")
        x = 0.0
        for k, t in testler.items():
            g = o.get(k)
            gerek(isinstance(g, dict), f"kalibrasyon örnek {n}: {k} eksik")
            if "net" in g:
                net = float(g["net"])
            else:
                d, y = g.get("d"), g.get("y")
                gerek(isinstance(d, int) and isinstance(y, int) and d >= 0 and y >= 0 and d + y <= t["soru"],
                      f"kalibrasyon örnek {n}: {k} doğru/yanlış geçersiz")
                net = d - y / bolen
            gerek(net >= en_az, f"kalibrasyon örnek {n}: {k} neti {net} < {en_az}; bu adaya KPSSP3 hesaplanmaz")
            x += t["agirlik"] * z(net, t)
        xs.append(x)
        ys.append(float(o["puan"]))
    if len(xs) < 2:
        return {"carpan": None, "sabit": None}, {"ornek": len(xs), "enBuyukArtik": None, "denetlendi": False,
                                                  "dosya": "data/raw/sb/kalibrasyon.json"}
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs)
    gerek(sxx > 1e-12, "kalibrasyon: örneklerin Σw·z değerleri birbirinden farklı olmalı")
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    a = my - b * mx
    gerek(b > 0, "kalibrasyon: çarpan pozitif çıkmalı")
    artik = max(abs(y - (a + b * x)) for x, y in zip(xs, ys))
    if n >= 3:
        gerek(artik < ARTIK_SINIRI, f"kalibrasyon: en büyük artık {artik:.6f} ≥ {ARTIK_SINIRI}; doğrusal model örneklere uymuyor")
    return ({"carpan": round(b, 10), "sabit": round(a, 10)},
            {"ornek": n, "enBuyukArtik": round(artik, 10), "denetlendi": n >= 3, "dosya": "data/raw/sb/kalibrasyon.json"})


def uret(okundu: str | None = None) -> dict:
    s = sayisal_oku()
    k = kilavuz_oku()
    for t in ("gy", "gk"):
        gerek(s[t]["soru"] == k["soru"][t], f"{t}: sayısal bilgilerdeki soru sayısı kılavuzla tutmuyor")
        gerek(0 <= s[t]["ort"] <= s[t]["soru"] and s[t]["ss"] > 0, f"{t}: ort/ss aralık dışı")
    testler = {t: {"soru": s[t]["soru"], "aday": s[t]["aday"], "ort": s[t]["ort"], "ss": s[t]["ss"], "agirlik": k["agirlik"][t]}
               for t in ("gy", "gk")}
    olcek_ifade = olcek_ara()
    olcek, kal = kalibrasyon(testler, k["yanlisBoleni"], k["enAzNet"])
    return {
        "kaynak": "ÖSYM, 2026-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler, Tablo 2; 2026 KPSS Kılavuzu (Lisans), madde 3.1, 3.10 ve Tablo-2",
        "okundu": okundu or datetime.date.today().isoformat(),
        "yanlisBoleni": k["yanlisBoleni"],
        "enAzNet": k["enAzNet"],
        "spOlcegi": olcek_ifade[0] if olcek_ifade else None,
        "kaynaklar": [
            {"ad": "ÖSYM, 2026-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler", "dosya": "data/raw/sb/kpss2026_lisans_sayisal.pdf",
             "sha256": sha256(SAYISAL), "yer": "s. 2, Tablo 2",
             "icerik": "Genel Yetenek ve Genel Kültür: aday sayısı, soru sayısı, ham puan (net) ortalaması ve standart sapması; yalnızca en az 1 neti olan adaylar"},
            {"ad": "2026 KPSS Kılavuzu (Lisans)", "dosya": "data/raw/sb/kpss2026_lisans_kilavuzu.pdf", "sha256": sha256(KILAVUZ),
             "yer": "madde 3.1, s. 16", "icerik": "Genel Yetenek 60, Genel Kültür 60 soru"},
            {"ad": "2026 KPSS Kılavuzu (Lisans)", "dosya": "data/raw/sb/kpss2026_lisans_kilavuzu.pdf", "sha256": sha256(KILAVUZ),
             "yer": "madde 3.10, s. 22–23", "icerik": "net = doğru − yanlış/4; net < 1 ise o testin standart puanı ve o testi içeren puan türü hesaplanmaz; KPSS formülü"},
            {"ad": "2026 KPSS Kılavuzu (Lisans)", "dosya": "data/raw/sb/kpss2026_lisans_kilavuzu.pdf", "sha256": sha256(KILAVUZ),
             "yer": "Tablo-2, s. 36", "icerik": "KPSSP3 = Genel Yetenek 0,50 + Genel Kültür 0,50"},
        ],
        "puanTurleri": {
            "P3": {"oturum": "2026-KPSS Lisans, Genel Yetenek - Genel Kültür oturumu", "testler": testler,
                   "olcek": olcek, "kalibrasyon": kal},
            "P93": None,
            "P94": None,
        },
    }


def yaz(veri: dict) -> str:
    return json.dumps(veri, ensure_ascii=False, indent=1) + "\n"


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        veri = uret()
    except OkumaHatasi as e:
        print("HATA:", e)
        return 1
    metin = yaz(veri)
    for p in CIKTILAR:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(metin, "utf-8", newline="\n")
    p3 = veri["puanTurleri"]["P3"]
    print("hesap.json yazıldı:", ", ".join(str(p.relative_to(ROOT)) for p in CIKTILAR))
    for t, ad in TEST_ETIKET.items():
        x = p3["testler"][t]
        print(f"  {ad}: {x['soru']} soru, {x['aday']} aday, net ort {x['ort']}, ss {x['ss']}, ağırlık {x['agirlik']}"
              f", 1 net = {x['agirlik'] / x['ss']:.6f} Σw·z")
    gy, gk = p3["testler"]["gy"], p3["testler"]["gk"]
    print(f"  1 net oranı GY/GK = {(gy['agirlik'] / gy['ss']) / (gk['agirlik'] / gk['ss']):.5f}")
    print("  yanlış böleni:", veri["yanlisBoleni"], "· en az net:", veri["enAzNet"])
    print("  SP ölçeği ifadesi:", veri["spOlcegi"] or "kaynaklarda bulunamadı (null)")
    print("  kalibrasyon:", p3["kalibrasyon"], "→ ölçek:", p3["olcek"])
    print("  P93, P94: null (kaynak arşivde yok)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
