"""İşlenmiş KPSS verisini doğrular; hata varsa 1 ile çıkar."""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding="utf-8")
hata = []
ESIK = {"lisans": 1000, "onlisans": 700, "ortaogretim": 200}


def kontrol(ok, m):
    print("GEÇTİ" if ok else "KALDI", m)
    if not ok:
        hata.append(m)


oku = lambda ad: json.loads((ROOT / "public/data" / ad).read_text("utf-8", errors="strict"),
                            parse_constant=lambda c: hata.append(f"geçersiz sayı {c}"))
nit = oku("nitelik_kodlari.json")
for d, w in nit.items():
    kontrol(len(w) > 800 and all(re.fullmatch(r"\d{4}", k) and len(v) > 10 for k, v in w.items()), f"{d} nitelik sözlüğü {len(w)} kod")
hepsi = []
for ad, esik in ESIK.items():
    r = oku(f"{ad}.json")
    hepsi += r
    kontrol(len(r) >= esik, f"{ad}: {len(r)} kadro satırı")
    kontrol(all(x["kurum"] and x["unvan"] and x["il"] and x["nitelik"] and x["adet"] > 0 for x in r), f"{ad}: zorunlu alanlar dolu")
    eksik = {k for x in r for k in x["nitelik"] if k not in nit.get(x["donem"], {})}
    kontrol(not eksik, f"{ad}: her nitelik kodunun açıklaması var {sorted(eksik)[:5]}")
    puanli = [x for x in r if x["donem"] != "2026-2"]
    kotu = [x["kod"] for x in puanli if x["yer"] is None or x["yer"] > x["adet"] or (x["yer"] > 0) != (x["min"] is not None)
            or x["min"] is not None and not 50 <= x["min"] <= x["max"] <= 100]
    kontrol(puanli and not kotu, f"{ad}: puanlar 50-100 arasında ve tutarlı {kotu[:5]}")
kontrol(len({(x["donem"], x["kod"]) for x in hepsi}) == len(hepsi), "kadro kodları tekil")
kontrol(len({x["il"] for x in hepsi}) == 81, f"il sayısı {len({x['il'] for x in hepsi})}")
metin = json.dumps(hepsi, ensure_ascii=False) + json.dumps(nit, ensure_ascii=False)
kontrol(not re.search("\ufffd|Ã.|Ä.|Å.|\u0307", metin) and all(c in metin for c in "ğüşıİöç"), "Türkçe karakterler sağlam")
for p in (ROOT / "public/data").glob("*.json"):
    kontrol(0 < p.stat().st_size < 25_000_000, f"{p.name} {p.stat().st_size / 1e6:.2f} MB")
print("SONUÇ:", "BAŞARILI" if not hata else f"{len(hata)} HATA")
sys.exit(bool(hata))
