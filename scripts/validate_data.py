"""İşlenmiş KPSS verisini doğrular; hata varsa 1 ile çıkar."""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding="utf-8")
hata = []
ESIK = {"lisans": 1000, "onlisans": 700, "ortaogretim": 200}
ONEK = {"lisans": "3", "onlisans": "2", "ortaogretim": "1"}  # kadro kodu: düzey + dönem no (01/02) ...
# Dönem kimlikleri tek yerde: data/donemler.json
DONEMLER = json.loads((ROOT / "data/donemler.json").read_text("utf-8"))
ACIK, SONUC, GECMIS = DONEMLER["acik"], DONEMLER["sonuc"], DONEMLER["gecmis"]
ISTIHDAM = {"MEMUR", "SÖZLEŞMELİ PERSONEL", "KİT SÖZLEŞMELİ PERSONEL"}
TESKILAT = {"MERKEZ", "TAŞRA", "DÖNER SERMAYE", "YURTDIŞI"}
# PDF'te dar sütunda tiresiz kırılan yer adı: uzun sözcükten sonra gelen 1-3 harflik büyük harf parça (ŞEREFLİKOÇHİSA R)
BOLUNMUS = re.compile(r"[A-ZÇĞİÖŞÜ]{5,} [A-ZÇĞİÖŞÜ]{1,3}\b(?!\.)")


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
    kontrol(all(re.fullmatch(r"\d{9}", x["kod"]) and x["kod"][0] == ONEK[ad] and x["kod"][1:3] == "0" + x["donem"][-1] for x in r),
            f"{ad}: kadro kodu biçimi düzey ve dönemle tutarlı")
    kontrol(all(x["yer"] is None and x["min"] is None and x["max"] is None for x in r if x["donem"] == ACIK), f"{ad}: {ACIK} satırlarında puan yok")
    kontrol({x["istihdam"] for x in r} <= ISTIHDAM and {x["teskilat"] for x in r} <= TESKILAT, f"{ad}: istihdam/teşkilat değerleri bilinen kümede")
    bol = [x["kod"] for x in r for f in ("il", "ilce") if x[f] and BOLUNMUS.search(x[f])]
    kontrol(not bol, f"{ad}: il/ilçe adlarında bölünmüş sözcük yok {bol[:5]}")
    eksik = {k for x in r for k in x["nitelik"] if k not in nit.get(x["donem"], {})}
    kontrol(not eksik, f"{ad}: her nitelik kodunun açıklaması var {sorted(eksik)[:5]}")
    puanli = [x for x in r if x["donem"] != ACIK]
    kotu = [x["kod"] for x in puanli if x["yer"] is None or x["yer"] > x["adet"] or (x["yer"] > 0) != (x["min"] is not None)
            or x["min"] is not None and not 50 <= x["min"] <= x["max"] <= 100]
    kontrol(puanli and not kotu, f"{ad}: puanlar 50-100 arasında ve tutarlı {kotu[:5]}")
kontrol(len({(x["donem"], x["kod"]) for x in hepsi}) == len(hepsi), "kadro kodları tekil")
# Kadro PDF'inde tek satırlık hücreye sığmayan kurum adı kesik basılabiliyor ("TAPU VE KADASTRO GENEL");
# tamamlanmamış kesik ad, başka bir kurum adının sözcük öneki olur ya da bağlaç/"GENEL" ile biter.
kurumlar = {x["kurum"] for x in hepsi}
kesik = sorted(a for a in kurumlar if a.split()[-1] in ("GENEL", "VE", "İLE") or any(b.startswith(a + " ") for b in kurumlar))
kontrol(not kesik, f"kurum adlarında kesik ad yok {kesik[:5]}")
# Geçmiş dönem (yalnızca sonuç dosyası): en küçük / en büyük puanlar
kontrol({x["donem"] for x in hepsi} == {ACIK, SONUC}, f"kadro dosyalarında yalnızca {ACIK} ve {SONUC} dönemleri var")
for ad in ESIK:
    g = oku(f"onceki_{ad}.json")
    kontrol(len(g) > 100 and {x["donem"] for x in g} == {GECMIS}, f"onceki_{ad}: {len(g)} satır, dönem {GECMIS}")
    kontrol(all(re.fullmatch(r"\d{9}", x["kod"]) and x["kod"][0] == ONEK[ad] and x["kod"][1:3] == "0" + GECMIS[-1] for x in g), f"onceki_{ad}: kod biçimi /{GECMIS[-1]} dönemi")
    kotu = [x["kod"] for x in g if not (x["kurum"] and x["unvan"] and x["il"] and x["teskilat"] in TESKILAT) or x["yer"] + x["bos"] != x["kont"]
            or (x["yer"] > 0) != (x["min"] is not None) or x["min"] is not None and not 50 <= x["min"] <= x["max"] <= 100]
    kontrol(not kotu, f"onceki_{ad}: alanlar dolu, yerleşen + boş = kontenjan, puanlar 50-100 {kotu[:5]}")
    kontrol(len({x["kod"] for x in g}) == len(g), f"onceki_{ad}: kodlar tekil")
    kotu = [x["kod"] for x in g if not x.get("nitelik") or not all(re.fullmatch(r"\d{4}", n) for n in x["nitelik"])
            or not all(n in nit[GECMIS] for n in x["nitelik"] if n[0] in "234")]
    kontrol(not kotu, f"onceki_{ad}: nitelik kodları dolu, öğrenim kodları {GECMIS} sözlüğünde {kotu[:5]}")
    kontrol(not ({x["il"] for x in g} - {x["il"] for x in hepsi}), f"onceki_{ad}: il adları {ACIK}/{SONUC} verisiyle aynı yazımda")
bozuk = [(d, k) for d, w in nit.items() for k, v in w.items() if v.count("mezun olmak") > 1 or not v[:1].isupper() or v == v.upper()]
kontrol(not bozuk, f"nitelik metinleri bozulmamış (yinelenen/yapışmış metin yok) {bozuk[:5]}")
ADLAR = ("lisans.json", "onlisans.json", "ortaogretim.json", "nitelik_kodlari.json", "onceki_lisans.json", "onceki_onlisans.json", "onceki_ortaogretim.json")
kontrol(all((ROOT / "data/processed" / f).read_bytes() == (ROOT / "public/data" / f).read_bytes() for f in ADLAR), "data/processed ile public/data aynı")
man = json.loads((ROOT / "data/raw/manifest.json").read_text("utf-8"))
kotu_ham = [e["file"] for e in man if not (ROOT / "data/raw" / e["file"]).exists()
            or hashlib.sha256((ROOT / "data/raw" / e["file"]).read_bytes()).hexdigest() != e["sha256"]]
kontrol(not kotu_ham, f"ham PDF'ler manifest sha256 ile aynı ({len(man)} dosya) {kotu_ham[:3]}")
kontrol(len({x["il"] for x in hepsi}) == 81, f"il sayısı {len({x['il'] for x in hepsi})}")
metin = json.dumps(hepsi, ensure_ascii=False) + json.dumps(nit, ensure_ascii=False)
kontrol(not re.search("\ufffd|Ã.|Ä.|Å.|\u0307", metin) and all(c in metin for c in "ğüşıİöç"), "Türkçe karakterler sağlam")
for p in (ROOT / "public/data").glob("*.json"):
    kontrol(0 < p.stat().st_size < 25_000_000, f"{p.name} {p.stat().st_size / 1e6:.2f} MB")
hs = subprocess.run([sys.executable, "-B", str(ROOT / "scripts/validate_hesap.py")], capture_output=True, text=True, encoding="utf-8")
kontrol(hs.returncode == 0, "hesap.json (validate_hesap.py) " + (hs.stdout + hs.stderr if hs.returncode else ""))
print("SONUÇ:", "BAŞARILI" if not hata else f"{len(hata)} HATA")
sys.exit(bool(hata))
