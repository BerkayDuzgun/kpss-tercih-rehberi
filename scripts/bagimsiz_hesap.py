"""hesap.json'u build_hesap.py'den bağımsız bir okuma yoluyla denetler; 0 fark varsa 0 ile çıkar.

build_hesap.py PDF metnini satır akışı (get_text("text")) olarak okur. Bu betik ise sözcükleri
konumlarıyla alır (get_text("words")), sütunları başlık sözcüklerinin yatay merkezlerine göre,
satırları dikey konuma göre atar. build_hesap.py'yi içe aktarmaz.
"""
import json
import pathlib
import re
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding="utf-8")
farklar: list[str] = []


def sayi(s: str) -> float:
    if not re.fullmatch(r"\d{1,3}(\.\d{3})*(,\d+)?", s):
        raise ValueError(f"sayı değil: {s!r}")
    return float(s.replace(".", "").replace(",", "."))


merkez = lambda w: (w[0] + w[2]) / 2


def sayisal_tablo() -> dict:
    sayfa = pymupdf.open(ROOT / "data/raw/sb/kpss2026_lisans_sayisal.pdf")[1]
    W = sayfa.get_text("words")
    bul = lambda s: [w for w in W if w[4] == s]
    ort_x = merkez(bul("Ortalama")[0])
    ss_x = (bul("Standart")[0][0] + bul("Sapma")[0][2]) / 2
    sinir = (ort_x + ss_x) / 2  # Ortalama ile Standart Sapma üst başlıkları arası
    ham = sorted(bul("Ham"), key=lambda w: w[0])
    dogru = sorted([w for w in bul("Doğru") if w[1] < 190], key=lambda w: w[0])
    if len(ham) != 2 or len(dogru) != 2 or not (merkez(ham[0]) < sinir < merkez(ham[1])):
        raise ValueError("başlık düzeni beklenmedik")
    sutun = {
        "aday": (bul("Aday")[0][0] + [w for w in bul("Sayısı") if abs(w[1] - bul("Aday")[0][1]) < 2][0][2]) / 2,
        "soru": merkez(bul("Toplam")[0]),
        "dogruOrt": merkez(dogru[0]), "ort": merkez(ham[0]),
        "dogruSs": merkez(dogru[1]), "ss": merkez(ham[1]),
    }
    sonuc = {}
    for k, ikinci in (("gy", "Yetenek"), ("gk", "Kültür")):
        etiket = [w for w in bul(ikinci) if w[1] > 190 and w[0] < 250]
        if len(etiket) != 1:
            raise ValueError(f"{ikinci} satırı tek değil")
        y = (etiket[0][1] + etiket[0][3]) / 2
        satir = [w for w in W if abs((w[1] + w[3]) / 2 - y) < 3 and w[0] > 300]
        if len(satir) != 6:
            raise ValueError(f"{ikinci} satırında 6 hücre bekleniyordu: {[w[4] for w in satir]}")
        kayit = {}
        for w in satir:
            ad = min(sutun, key=lambda s: abs(sutun[s] - merkez(w)))
            if ad in kayit:
                raise ValueError(f"{ikinci}: {ad} sütununa iki hücre düştü")
            kayit[ad] = sayi(w[4])
        sonuc[k] = kayit
    return sonuc


def kilavuz_p3() -> dict:
    sayfa = pymupdf.open(ROOT / "data/raw/sb/kpss2026_lisans_kilavuzu.pdf")[38]  # basılı s. 36
    W = sayfa.get_text("words")
    yet = [w for w in W if w[4] == "YETENEK"][0]
    kul = [w for w in W if w[4] == "KÜLTÜR"][0]
    p3 = [w for w in W if w[4] == "KPSSP3"][0]
    satir = [w for w in W if abs(w[1] - p3[1]) < 4 and w[0] > p3[2]]
    # Sütun başlıkları dik yazılmış (ör. "GENEL" / "YETENEK" yan yana iki satır). Başlık sözcükleri yatay
    # merkezlerine göre kümelenir (aralık > 14 pt yeni sütun); her hücre en yakın sütun kümesine atanır.
    baslik = sorted((w for w in W if w[3] < p3[1] - 20 and w[1] > 60 and w[4].isupper() and w[0] > p3[2]), key=merkez)
    kume: list[list] = []
    for w in baslik:
        if kume and merkez(w) - merkez(kume[-1][-1]) <= 14:
            kume[-1].append(w)
        else:
            kume.append([w])
    orta = lambda k: sum(merkez(w) for w in k) / len(k)
    hucre = {}
    for w in satir:
        k = min(kume, key=lambda k: abs(orta(k) - merkez(w)))
        ad = "gy" if yet in k else "gk" if kul in k else None
        if ad is None or ad in hucre or abs(orta(k) - merkez(w)) > 8:
            raise ValueError(f"KPSSP3 satırında GY/GK dışında ya da yinelenen hücre: {w[4]}")
        hucre[ad] = sayi(w[4])
    return hucre


def soru_sayisi() -> dict:
    sayfa = pymupdf.open(ROOT / "data/raw/sb/kpss2026_lisans_kilavuzu.pdf")[18]  # basılı s. 16
    m = re.findall(r"\((\d+)\)", " ".join(w[4] for w in sayfa.get_text("words")
                                          if w[4].startswith("(") and w[4].endswith(")")))
    return {"gy": int(m[0]), "gk": int(m[1])}


def esit(ad, a, b):
    if a != b:
        farklar.append(f"{ad}: PDF {a!r} ≠ hesap.json {b!r}")
    print("aynı " if a == b else "FARK ", ad, a)


def main() -> int:
    v = json.loads((ROOT / "public/data/hesap.json").read_text("utf-8"))
    p3 = v["puanTurleri"]["P3"]["testler"]
    try:
        tablo, agirlik, soru = sayisal_tablo(), kilavuz_p3(), soru_sayisi()
    except (ValueError, IndexError) as e:
        print("OKUNAMADI:", e)
        return 1
    for k in ("gy", "gk"):
        for a in ("aday", "soru", "ort", "ss"):
            esit(f"{k}.{a} (sayısal bilgiler Tablo 2)", tablo[k][a], p3[k][a])
        esit(f"{k}.agirlik (kılavuz Tablo-2)", agirlik.get(k), p3[k]["agirlik"])
        esit(f"{k}.soru (kılavuz madde 3.1)", soru[k], p3[k]["soru"])
        # Ham puan ortalaması doğru ortalamasından küçük olmalı (yanlışlar düşülür): sütun karışmasına karşı
        if not tablo[k]["ort"] < tablo[k]["dogruOrt"]:
            farklar.append(f"{k}: ham ortalama doğru ortalamasından küçük değil; sütunlar karışmış olabilir")
    print("SONUÇ:", "0 fark" if not farklar else f"{len(farklar)} fark")
    for f in farklar:
        print("  ", f)
    return 1 if farklar else 0


if __name__ == "__main__":
    sys.exit(main())
