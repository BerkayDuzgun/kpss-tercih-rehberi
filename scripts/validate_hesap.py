"""public/data/hesap.json doğrulaması; hata varsa 1 ile çıkar.

Denetimler: şema (src/lib/hesap.ts HesapVerisi), PDF'lerden taze okumayla birebir eşitlik
(build_hesap.uret), ort ∈ [0, soru], ss > 0, KPSSP3 ağırlık toplamı 1,0 (kılavuz Tablo-2),
public == processed, kaynak dosyaların sha256'sı ve ölçek varsa kalibrasyon artıkları.
"""
import hashlib
import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))  # py -I betik klasörünü yola eklemez
import build_hesap  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
hata: list[str] = []


def kontrol(ok, m):
    print("GEÇTİ" if ok else "KALDI", m)
    if not ok:
        hata.append(m)


sayi = lambda x: isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)
sayi_null = lambda x: x is None or sayi(x)


def sema(v) -> list[str]:
    e = []
    if not isinstance(v, dict):
        return ["kök nesne değil"]
    for a, tip in (("kaynak", str), ("okundu", str), ("kaynaklar", list), ("puanTurleri", dict)):
        if not isinstance(v.get(a), tip):
            e.append(f"{a} türü yanlış")
    for a in ("yanlisBoleni", "enAzNet"):
        if not sayi_null(v.get(a)):
            e.append(f"{a} sayı/null değil")
    if not (v.get("spOlcegi") is None or isinstance(v.get("spOlcegi"), str)):
        e.append("spOlcegi metin/null değil")
    for k in v.get("kaynaklar") or []:
        if not all(isinstance(k.get(a), str) and k.get(a) for a in ("ad", "dosya", "sha256", "yer", "icerik")):
            e.append(f"kaynak kaydı eksik: {k}")
    pt = v.get("puanTurleri") or {}
    if set(pt) != {"P3", "P93", "P94"}:
        e.append("puanTurleri anahtarları P3/P93/P94 değil")
    for ad, p in pt.items():
        if p is None:
            continue
        if not isinstance(p.get("oturum"), str):
            e.append(f"{ad}.oturum")
        t = p.get("testler") or {}
        if set(t) != {"gy", "gk"}:
            e.append(f"{ad}.testler anahtarları")
        for k, x in t.items():
            if not all(sayi_null(x.get(a)) for a in ("soru", "ort", "ss", "agirlik")) or not sayi_null(x.get("aday")):
                e.append(f"{ad}.{k} alanları")
        o = p.get("olcek") or {}
        if not (sayi_null(o.get("carpan")) and sayi_null(o.get("sabit"))) or (o.get("carpan") is None) != (o.get("sabit") is None):
            e.append(f"{ad}.olcek")
        kal = p.get("kalibrasyon")
        if kal is not None and not (isinstance(kal.get("ornek"), int) and sayi_null(kal.get("enBuyukArtik")) and isinstance(kal.get("denetlendi"), bool)):
            e.append(f"{ad}.kalibrasyon")
    return e


def main() -> int:
    pub = ROOT / "public/data/hesap.json"
    pro = ROOT / "data/processed/hesap.json"
    kontrol(pub.exists() and pro.exists(), "hesap.json iki konumda da var")
    if hata:
        return 1
    kontrol(pub.read_bytes() == pro.read_bytes(), "public/data/hesap.json == data/processed/hesap.json")
    v = json.loads(pub.read_text("utf-8"))
    e = sema(v)
    kontrol(not e, "şema (HesapVerisi) " + ("; ".join(e) if e else "uygun"))
    if e:
        return 1
    try:
        taze = build_hesap.uret(okundu=v["okundu"])
    except build_hesap.OkumaHatasi as x:
        kontrol(False, f"PDF'ten taze okuma: {x}")
        return 1
    kontrol(build_hesap.yaz(taze) == pub.read_text("utf-8"), "PDF'lerden taze okuma ile dosya birebir aynı")
    p3 = v["puanTurleri"]["P3"]
    for k, x in p3["testler"].items():
        kontrol(x["soru"] == 60, f"P3.{k}: 60 soru (kılavuz madde 3.1)")
        kontrol(0 <= x["ort"] <= x["soru"], f"P3.{k}: ort {x['ort']} ∈ [0, {x['soru']}]")
        kontrol(x["ss"] > 0, f"P3.{k}: ss {x['ss']} > 0")
        kontrol(x["aday"] > 0, f"P3.{k}: aday sayısı {x['aday']} > 0")
    kontrol(abs(sum(x["agirlik"] for x in p3["testler"].values()) - 1.0) < 1e-12, "KPSSP3 ağırlık toplamı 1,0 (Tablo-2: 0,50 + 0,50)")
    kontrol(v["yanlisBoleni"] == 4 and v["enAzNet"] == 1, "yanlış böleni 4, en az net 1 (madde 3.10)")
    kontrol(v["puanTurleri"]["P93"] is None and v["puanTurleri"]["P94"] is None, "P93/P94 null (kaynak arşivde yok)")
    for k in v["kaynaklar"]:
        p = ROOT / k["dosya"]
        kontrol(p.exists() and hashlib.sha256(p.read_bytes()).hexdigest() == k["sha256"], f"kaynak sha256: {k['dosya']} ({k['yer']})")
    o, kal = p3["olcek"], p3["kalibrasyon"]
    if o["carpan"] is None:
        kontrol(kal["ornek"] < 2, f"ölçek yok ve kalibrasyon örneği {kal['ornek']} < 2")
    else:
        kontrol(o["carpan"] > 0 and kal["ornek"] >= 2, f"ölçek: çarpan {o['carpan']} > 0, {kal['ornek']} örnek")
        if kal["ornek"] >= 3:
            kontrol(kal["enBuyukArtik"] < build_hesap.ARTIK_SINIRI, f"kalibrasyon en büyük artık {kal['enBuyukArtik']} < {build_hesap.ARTIK_SINIRI}")
    print("SONUÇ:", "GEÇTİ" if not hata else f"KALDI ({len(hata)} hata)")
    return 1 if hata else 0


if __name__ == "__main__":
    sys.exit(main())
