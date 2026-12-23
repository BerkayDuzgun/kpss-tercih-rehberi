"""ÖSYM KPSS PDF'lerini (kadro, puan, nitelik) yerel JSON dosyalarına çevirir."""
import concurrent.futures as cf
import json
import pathlib
import re
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW, OUT, PUB = ROOT / "data/raw", ROOT / "data/processed", ROOT / "public/data"
LEVELS = ("lisans", "onlisans", "ortaogretim")
# Dönem kimlikleri tek yerde: data/donemler.json (acik: tercihi açık, sonuc: puanı açıklanmış son dönem, gecmis: seyir dönemi)
DONEMLER = json.loads((ROOT / "data/donemler.json").read_text("utf-8"))
CODE = re.compile(r"\d{9}")
key = lambda s: re.sub(r"[\W_]", "", s)
clean = lambda s: re.sub(r"\s+", " ", s or "").strip()


def yer_adi(s: str | None) -> str:
    """İl/ilçe hücresi: dar sütunda tiresiz kırılan adları (ŞEREFLİKOÇHİSA|R, KONAK(ALSANC|AK)) birleştirir.
    Yer adlarında 4 harften kısa ayrı sözcük yok; kırılmanın ardındaki 1-4 harflik parça önceki satıra yapıştırılır."""
    parcalar = [x.strip() for x in (s or "").split("\n") if x.strip()]
    out = ""
    for x in parcalar:
        out = out + x if out and re.fullmatch(r"[A-ZÇĞİÖŞÜ()]{1,4}\)?", x) else (out + " " + x if out else x)
    return clean(out)


def scores(path: str) -> dict:
    lines = [x.strip() for p in pymupdf.open(path) for x in p.get_text().split("\n") if x.strip()]
    idx = [i for i, x in enumerate(lines) if CODE.fullmatch(x)]
    out = {}
    for a, b in zip(idx, idx[1:] + [len(lines)]):
        m = re.match(r"(.+?) (\d+) (\d+) (\d+) (\d+,\d+|-+) (\d+,\d+|-+)", " ".join(lines[a + 1:b]))
        assert m and lines[a] not in out, f"{path}: okunamayan satır {lines[a]}"
        f = lambda s: None if s.startswith("-") else float(s.replace(",", "."))
        out[lines[a]] = dict(ad=m[1], kont=int(m[2]), yer=int(m[3]), min=f(m[5]), max=f(m[6]))
    return out


# Geçmiş dönem: sonuç (en küçük / en büyük puan) dosyası kpss_<dönem>_<düzey>_minmax.pdf esas; aynı dönemin kadro tablosu
# ve nitelik sözlüğü varsa ilçe ve nitelik kodları koda göre eklenir (kod kümeleri, unvan, il ve adet birebir tutmalı).


def ayar(argv: list[str]):
    """Dönemler ve klasörler. Varsayılan: data/donemler.json, data/raw → data/processed + public/data.
    --donemler ACIK,SONUC,GECMIS dönemleri değiştirir; --kuru HAM CIKTI başka klasörden okuyup yalnızca CIKTI'ya yazar
    (yayındaki veriye dokunmadan yeni dönem dosya adlarını denemek için)."""
    dn = dict(DONEMLER)
    if "--donemler" in argv:
        dn["acik"], dn["sonuc"], dn["gecmis"] = argv[argv.index("--donemler") + 1].split(",")
    for v in (dn["acik"], dn["sonuc"], dn["gecmis"]):
        assert re.fullmatch(r"20\d\d-[12]", v), f"dönem biçimi YYYY-1 ya da YYYY-2 olmalı: {v}"
    ham, cikti = RAW, (OUT, PUB)
    if "--kuru" in argv:
        i = argv.index("--kuru")
        ham, hedef = pathlib.Path(argv[i + 1]).resolve(), pathlib.Path(argv[i + 2]).resolve()
        assert not hedef.is_relative_to(ROOT / "public") and not hedef.is_relative_to(ROOT / "data"), "kuru çalıştırma yayındaki veriye yazamaz"
        cikti = (hedef,)
    return (dn["acik"], dn["sonuc"]), {dn["gecmis"]: f"kpss_{dn['gecmis']}_{{}}_minmax.pdf"}, ham, cikti


def minmax(path: str) -> dict:
    """ÖSYM yerleştirme sonuçları en küçük/en büyük puan tablosu: hücreler tablo bulucuyla okunur, puan satırı ayrıca scores() ile denetlenir."""
    out = {}
    for page in pymupdf.open(path):
        for tb in page.find_tables().tables:
            for r in tb.extract():
                c = [clean(x) for x in r]
                if len(c) != 8 or not CODE.fullmatch(c[0]):
                    continue
                parca = [clean(x) for x in c[1].rsplit(" / ", 2)]
                assert len(parca) == 3 and c[0] not in out, f"{path}: {c}"
                f = lambda v: None if not v or v.startswith("-") else float(v.replace(",", "."))
                out[c[0]] = dict(kurum=parca[0], il=parca[1], teskilat=parca[2], unvan=c[2], kont=int(c[3]), yer=int(c[4]),
                                 bos=int(c[5]), min=f(c[6]), max=f(c[7]))
    sc = scores(path)  # ikinci okuma: satır metninden
    assert set(sc) == set(out), f"{path}: kod kümeleri farklı"
    for k, v in out.items():
        s = sc[k]
        assert (s["kont"], s["yer"], s["min"], s["max"]) == (v["kont"], v["yer"], v["min"], v["max"]), f"{path} {k}: {s} / {v}"
        assert v["yer"] + v["bos"] == v["kont"], f"{path} {k}: yerleşen + boş ≠ kontenjan"
    return out


def posts(path: str) -> dict:
    """Kadro tablosu. Sütunlar başlık adından bulunur; dönemler arasında sayıları değişiyor."""
    out, cols, seen = {}, None, set()
    for page in pymupdf.open(path):
        seen |= set(re.findall(r"(?m)^\s*(30\d{7}|20\d{7}|10\d{7})\b", page.get_text()))
        for tb in page.find_tables().tables:
            for r in tb.extract():
                c = [clean(x) for x in r]
                if cols and CODE.fullmatch(c[0]):
                    for k in ("İL", "İLÇE"):
                        if k in cols:
                            c[cols[k]] = yer_adi(r[cols[k]])
                if "KURUM ADI" in c:
                    cols = {n: i for i, n in enumerate(c) if n}
                    unvan = next(n for n in cols if re.search(r"[UÜ]NVAN", n))
                elif cols and CODE.fullmatch(c[0]):
                    g = lambda *n: next((c[cols[k]] for k in n if k in cols and c[cols[k]] not in ("", "-")), None)
                    # Nitelik sütunlarının başlığı dönemden döneme "Nit1" ya da yalnızca "1"
                    nit = re.findall(r"\d{4}", " ".join(c[cols["Nit1" if "Nit1" in cols else "1"]:]))
                    out[c[0]] = dict(kurum=g("KURUM ADI"), istihdam=g("İSTİHDAM ŞEKLİ"), unvan=g(unvan),
                                     il=g("İL"), ilce=g("İLÇE"), birim=g("BİRİM ADI"),
                                     teskilat=g("TEŞKİLAT"), adet=int(g("ADET")), nitelik=nit)
    assert seen == out.keys(), f"{path}: okunamayan kadro {sorted(seen ^ out.keys())[:5]}"
    return out


def bosluk_ekle(metin: str, kelimeli: str) -> str:
    """PDF'te boşluk karakteri olmadan, yalnızca aralıkla ayrılmış sözcükler ("mezun|olmak") extract() ile bitişik gelir.
    Sözcük kutularından kurulan metindeki boşlukları, harfler birebir aynıysa ekler; tire, eğik çizgi ve parantezden sonra eklemez."""
    if metin.replace(" ", "") != kelimeli.replace(" ", ""):
        return metin
    out, j = [], 0
    for ch in metin:
        while j < len(kelimeli) and kelimeli[j] == " " and ch != " ":
            if out and out[-1] not in " -/(" :
                out.append(" ")
            j += 1
        out.append(ch)
        j += 1 if j < len(kelimeli) and kelimeli[j] == ch else 0
    return clean("".join(out))


def codes(path: str) -> dict:
    """Nitelik / özel koşul sözlüğü: 4 haneli kod ve resmi metin."""
    out = {}
    for page in pymupdf.open(path):
        for tb in page.find_tables().tables:
            for satir, r in zip(tb.rows, tb.extract()):
                c = [clean(x) for x in r]
                i = next((i for i, x in enumerate(c) if x), None)
                if i is not None and re.fullmatch(r"\d{4}", c[i]):
                    j = next((j for j in range(i + 1, len(c)) if re.search(r"[A-Za-zÇĞİÖŞÜçğıöşü]{3}", c[j])), None)
                    text = c[j] if j is not None else None
                    if text and satir.cells[j]:
                        kutu = pymupdf.Rect(satir.cells[j])  # yalnızca ortası hücrede olan sözcükler (komşu satırdan taşan parçalar değil)
                        sozcuk = sorted((w for w in page.get_text("words", clip=kutu) if pymupdf.Point((w[0] + w[2]) / 2, (w[1] + w[3]) / 2) in kutu),
                                        key=lambda w: (w[5], w[6], w[7]))
                        text = bosluk_ekle(text, clean(" ".join(w[4] for w in sozcuk)))
                    if text:
                        # Ortaöğretim listesinde aynı kod her alan/dal için yinelenir; sonraki satırlarda hücre sınırı
                        # yanlış bölünebildiği için ilk (tam) okunan metin esas alınır.
                        out.setdefault(c[i], text)
    return out


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    PERIODS, GECMIS, RAW, CIKTI = ayar(sys.argv[1:])
    print("dönemler: açık", PERIODS[0], "| sonuç", PERIODS[1], "| geçmiş", *GECMIS, "| ham:", RAW, "| çıktı:", *CIKTI)
    jobs, missing = {}, []
    with cf.ProcessPoolExecutor(8) as ex:
        for p in PERIODS:
            for kind, fn, names in (("tablo", posts, LEVELS), ("puan", scores, LEVELS), ("nitelik", codes, LEVELS),
                                    ("ozel", codes, ("kosullar",))):
                if p == PERIODS[0] and kind == "puan":
                    continue  # tercih dönemi açık; puanlar henüz yok
                for n in names:
                    path = RAW / f"kpss{p}_{kind}_{n}.pdf"
                    if path.exists():
                        jobs[p, kind, n] = ex.submit(fn, str(path))
                    else:
                        missing.append(path.name)
        for p, ad in GECMIS.items():
            for n in LEVELS:
                # Sonuç dönemi bir sonraki geçişte geçmişe kayar: aynı belge kpss<dönem>_puan_<düzey>.pdf adıyla durur
                mm = RAW / ad.format(n) if (RAW / ad.format(n)).exists() else RAW / f"kpss{p}_puan_{n}.pdf"
                for kind, fn, path in (("minmax", minmax, mm), ("tablo", posts, RAW / f"kpss{p}_tablo_{n}.pdf"),
                                       ("nitelik", codes, RAW / f"kpss{p}_nitelik_{n}.pdf")):
                    if path.exists():
                        jobs[p, kind, n] = ex.submit(fn, str(path))
                    else:
                        missing.append(path.name)
        data = {k: f.result() for k, f in jobs.items()}
    words = {}  # dönem -> kod -> metin; aynı kod dönemden döneme farklı anlam taşıyabiliyor
    for (p, kind, n), d in data.items():
        if kind in ("nitelik", "ozel"):
            w = words.setdefault(p, {})
            for k, t in d.items():
                assert w.get(k, t) == t, f"{p} {k}: aynı dönemde iki farklı metin"
                w[k] = t
    for hedef in CIKTI:
        hedef.mkdir(parents=True, exist_ok=True)
    total, duzeltilen = {}, {}
    for lv in LEVELS:
        rows = []
        for p in PERIODS:
            post, sc = data.get((p, "tablo", lv)), data.get((p, "puan", lv), {})
            if not post:
                continue
            for c, r in post.items():
                s = sc.get(c, {})
                assert not sc or s and s["kont"] == r["adet"], f"{p} {c}: kadro ve puan tablosu uyuşmuyor"
                assert not sc or key(r["unvan"]) in key(s["ad"]) and key(r["il"]) in key(s["ad"]), f"{p} {c}: {r['unvan']} / {s['ad']}"
                # Kadro tablosunda tek satırlık hücreye sığmayan kurum adı kesik basılmış olabilir ("TAPU VE KADASTRO GENEL");
                # aynı kodun puan tablosundaki adı ("KURUM / İL / TEŞKİLAT") tamsa ve kesik adla başlıyorsa resmî tam ad kullanılır.
                tam = clean(s.get("ad", "").split(" / ")[0]) if s else ""
                if tam != r["kurum"] and tam.startswith(r["kurum"] + " "):
                    r = {**r, "kurum": tam}
                    duzeltilen[lv] = duzeltilen.get(lv, 0) + 1
                rows.append(dict(donem=p, kod=c, **r, yer=s.get("yer"), min=s.get("min"), max=s.get("max")))
        total[lv] = len(rows)
        for d in CIKTI:
            (d / f"{lv}.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), "utf-8")
    gecmis = {}
    for lv in LEVELS:
        satir = []
        for p in GECMIS:
            mm, tb = data.get((p, "minmax", lv), {}), data.get((p, "tablo", lv), {})
            assert not tb or set(tb) == set(mm), f"{p} {lv}: kadro tablosu ve sonuç dosyası kodları farklı"
            for k, v in sorted(mm.items()):
                t = tb.get(k)
                if t:
                    assert key(t["unvan"]) == key(v["unvan"]) and key(t["il"]) == key(v["il"]) and t["adet"] == v["kont"], f"{p} {k}: {t} / {v}"
                    assert all(n in words.get(p, {}) for n in t["nitelik"] if re.fullmatch(r"[234]\d{3}", n)), f"{p} {k}: öğrenim kodu sözlükte yok"
                # Kurum adı sonuç dosyasından (kadro tablosunda kesik basılabiliyor); ilçe ve nitelik kodları kadro tablosundan
                satir.append(dict(donem=p, kod=k, **v, ilce=t and t["ilce"], nitelik=t["nitelik"] if t else None))
        gecmis[lv] = len(satir)
        for d in CIKTI:
            (d / f"onceki_{lv}.json").write_text(json.dumps(satir, ensure_ascii=False, separators=(",", ":")), "utf-8")
    for d in CIKTI:
        (d / "nitelik_kodlari.json").write_text(
            json.dumps({p: dict(sorted(w.items())) for p, w in words.items()}, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print("kayıt", total, "| nitelik kodu", {p: len(w) for p, w in words.items()}, "| puan tablosundan tamamlanan kurum adı", duzeltilen, "| geçmiş dönem sonuç satırı", gecmis)
    if missing:
        print("EKSİK RESMİ DOSYALAR (data/raw/):", *missing, sep="\n  ")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
