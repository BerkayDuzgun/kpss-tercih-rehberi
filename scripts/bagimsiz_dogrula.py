"""Bağımsız ikinci okuyucu: ham ÖSYM PDF'lerini yayımlanan JSON'dan ve parse_and_build.py'den bağımsız olarak
yeniden okur, public/data altındaki her alanı tek tek karşılaştırır. Yalnızca okur; hiçbir veri dosyasını değiştirmez.

Yöntem (ana okuyucudan farklı):
  * Ana okuyucu pymupdf `page.find_tables()` + `extract()` hücrelerini kullanır.
  * Bu betik pymupdf'in yalnızca sözcük kutularını (`page.get_text("words")`) kullanır. Sütun sınırları sayfadaki
    dikey çizgilerin x konumlarından, sütun adları başlık sözcüklerinin bu aralıklara düşmesinden bulunur.
    Satırlar tablo çizgilerinden değil metinden kurulur: kadro/puan tablolarında her sözcük y merkezine en yakın
    9 haneli kadro koduna (hücreler dikeyde ortalı), nitelik sözlüklerinde ise bir sonraki koda kadar uzanan banda
    (hücreler üste dayalı) atanır.
  (Ortamda pdfplumber / pypdf / pdfminer.six kurulu değil; ağdan paket indirilmedi.)

Kullanım:
  py -I scripts/bagimsiz_dogrula.py                 # karşılaştırma özeti
  py -I scripts/bagimsiz_dogrula.py --ornek 50 --tohum 20261221   # ayrıca rastgele örnek tablosu (Markdown)
  py -I scripts/bagimsiz_dogrula.py --dok dosya.json   # bağımsız okumanın tamamını JSON'a yaz
"""
import argparse
import concurrent.futures as cf
import json
import pathlib
import random
import re
import subprocess
import sys
from collections import Counter, defaultdict

import pymupdf

KOK = pathlib.Path(__file__).resolve().parent.parent
HAM, YAYIN = KOK / "data/raw", KOK / "public/data"
KOK_HESAP = pathlib.Path(__file__).with_name("bagimsiz_hesap.py")
DUZEYLER = ("lisans", "onlisans", "ortaogretim")
DONEMLER = ("2026-2", "2026-1")
ALANLAR = ("kurum", "istihdam", "unvan", "il", "ilce", "birim", "teskilat", "adet", "nitelik", "yer", "min", "max")


# ---------------------------------------------------------------- sayfa geometrisi
def cizgiler(sayfa):
    """Dikey çizgilerin x konumları (1 pt'den yakın olanlar tek) ve yatay çizgiler [(y, x0, x1)]."""
    xs, hs = [], []
    for g in sayfa.get_drawings():
        for it in g["items"]:
            if it[0] == "l":
                a, b = it[1], it[2]
                if abs(a.x - b.x) < 0.5 and abs(a.y - b.y) > 3:
                    xs.append(a.x)
                elif abs(a.y - b.y) < 0.5 and abs(a.x - b.x) > 3:
                    hs.append((a.y, min(a.x, b.x), max(a.x, b.x)))
            elif it[0] == "re":
                r = it[1]
                if r.width < 2 and r.height > 3:
                    xs.append((r.x0 + r.x1) / 2)
                elif r.height < 2 and r.width > 3:
                    hs.append(((r.y0 + r.y1) / 2, r.x0, r.x1))
                elif r.width >= 2 and r.height >= 2:  # dikdörtgen kenarları
                    xs += [r.x0, r.x1]
                    hs += [(r.y0, r.x0, r.x1), (r.y1, r.x0, r.x1)]
    out = []
    for x in sorted(xs):
        if not out or x - out[-1] > 1:
            out.append(x)
    return out, hs


def ayiricilar(hs, x0, x1):
    """İlk sütunu (x0..x1) boydan boya kesen yatay çizgilerin y konumları: satır sınırları."""
    ys = []
    for y, a, b in sorted(hs):
        if a <= x0 + 2 and b >= x1 - 2 and (not ys or y - ys[-1] > 1):
            ys.append(y)
    return ys


def bant(ym, ys):
    for i in range(len(ys) - 1):
        if ys[i] <= ym < ys[i + 1]:
            return i
    return None


def sozcukler(sayfa):
    """(x0, y0, x1, y1, metin, xm, ym) listesi."""
    return [(w[0], w[1], w[2], w[3], w[4], (w[0] + w[2]) / 2, (w[1] + w[3]) / 2) for w in sayfa.get_text("words")]


def sutun_no(xm, xs):
    for i in range(len(xs) - 1):
        if xs[i] <= xm < xs[i + 1]:
            return i
    return None


def satirlara(ws, tol=2.0):
    """Bir hücredeki sözcükleri görsel satırlara böler: [[sözcük...], ...] (yukarıdan aşağı, soldan sağa)."""
    out = []
    for w in sorted(ws, key=lambda w: (w[6], w[0])):
        if out and abs(out[-1][0][6] - w[6]) <= tol:
            out[-1].append(w)
        else:
            out.append([w])
    return [sorted(s, key=lambda w: w[0]) for s in out]


def satir_metni(s):
    return " ".join(w[4] for w in s)


def hucre(ws, yer_adi=False, sag=None):
    """Hücre metni. Satırlar boşlukla birleşir. Yer adı sütunlarında (il/ilçe) bir satır sütunun sağ kenarına
    dayanmışsa ve sonraki satır tek parça ise sözcük ortasından kırılmış sayılır ve boşluksuz birleşir."""
    st = satirlara(ws)
    if not st:
        return ""
    metin = satir_metni(st[0])
    for onceki, s in zip(st, st[1:]):
        bitisik = yer_adi and sag is not None and sag - onceki[-1][2] < 6 and len(onceki) == 1
        metin += ("" if bitisik else " ") + satir_metni(s)
    return re.sub(r"\s+", " ", metin).strip()


# ---------------------------------------------------------------- satır bantları
BASLIK_SOZ = re.compile(r"KODU|Kodu|Nit1|KURUM|Puan|NİTELİK|Nitelik|ÖĞRENİM")


def satir_bantlari(sayfa, kod_re, yol, pno, yetimler):
    """Sayfanın sözcüklerini yatay çizgi bantlarına dağıtır; her bantta ilk sütunda tek bir kod (çapa) beklenir.
    Döner: (xs, [(kod_sözcüğü, bant_sözcükleri)]). Kodsuz ama metinli bantlar `yetimler`e yazılır."""
    xs, hs = cizgiler(sayfa)
    ys = ayiricilar(hs, xs[0], xs[1])
    ws = [w for w in sozcukler(sayfa) if xs[0] <= w[5] <= xs[-1]]
    bantlar = defaultdict(list)
    for w in ws:
        i = bant(w[6], ys)
        if i is not None:
            bantlar[i].append(w)
    out = []
    for i in sorted(bantlar):
        bw = bantlar[i]
        capa = [w for w in bw if sutun_no(w[5], xs) == 0 and kod_re.fullmatch(w[4])]
        if len(capa) == 1:
            out.append((capa[0], bw))
        elif len(capa) > 1:
            yetimler.append((pathlib.Path(yol).name, pno, "BİRDEN ÇOK KOD", " ".join(w[4] for w in capa)))
        else:
            metin = " ".join(satir_metni(x) for x in satirlara(bw))
            if not BASLIK_SOZ.search(metin):
                yetimler.append((pathlib.Path(yol).name, pno, "KODSUZ BANT", metin))
    return xs, out


# ---------------------------------------------------------------- kadro tablosu
BASLIK = {"KURUM": "kurum", "İSTİHDAM": "istihdam", "NVAN": "unvan", "İLÇE": "ilce", "BİRİM": "birim",
          "TEŞKİLAT": "teskilat", "ADET": "adet", "ÖSYM": "kod"}


def kadro_tablosu(yol):
    out, sutunlar, yetim = {}, None, []
    for pno, sayfa in enumerate(pymupdf.open(yol), 1):
        xs, _ = cizgiler(sayfa)
        ws = sozcukler(sayfa)
        # başlık çapası: 2026 dosyalarında "Nit1", 2025/2 dosyalarında nitelik sütunları yalnızca "1".."19" ve çapa "ADET"
        nit1 = [w for w in ws if w[4] == "Nit1"] or [w for w in ws if w[4] == "ADET"]
        if nit1:  # başlık: çapa ile aynı bantta (±8 pt) kalan sözcükler, x aralığına göre sütunlara
            yb = nit1[0][6]
            bas = defaultdict(list)
            for w in ws:
                if abs(w[6] - yb) <= 8:
                    i = sutun_no(w[5], xs)
                    if i is not None:
                        bas[i].append(w)
            sutunlar, nitler = {}, []
            for i, bw in bas.items():
                ad = satir_metni(sorted(bw, key=lambda w: (w[1], w[0])))
                if re.fullmatch(r"Nit\d+|\d{1,2}", ad):
                    nitler.append(i)
                elif ad == "İL":
                    sutunlar["il"] = i
                else:
                    for k, v in BASLIK.items():
                        if k in ad:
                            sutunlar[v] = i
            sutunlar["nit"] = sorted(nitler)
        assert sutunlar and sutunlar.get("kod") == 0, f"{yol}: başlık bulunamadı (s. {pno})"
        xs, satirlar = satir_bantlari(sayfa, re.compile(r"\d{9}"), yol, pno, yetim)
        for c, bw in satirlar:
            hs = defaultdict(list)
            for w in bw:
                hs[sutun_no(w[5], xs)].append(w)
            al = lambda ad, **kw: (hucre(hs[sutunlar[ad]], sag=xs[sutunlar[ad] + 1], **kw) or None) if ad in sutunlar else None
            bos = lambda v: None if v in (None, "", "-") else v
            nit = [w[4] for i in sutunlar["nit"] for w in sorted(hs[i], key=lambda w: (w[6], w[0]))]
            kod = c[4]
            assert kod not in out, f"{yol}: yinelenen kod {kod}"
            # ham satır: sütun sırasıyla hücre metinleri
            ham = " | ".join(hucre(hs[i]) or "·" for i in range(len(xs) - 1) if i not in sutunlar["nit"][1:])
            ham += " " + " ".join(nit[1:]) if len(nit) > 1 else ""
            out[kod] = dict(kurum=bos(al("kurum")), istihdam=bos(al("istihdam")), unvan=bos(al("unvan")),
                            il=bos(al("il", yer_adi=True)), ilce=bos(al("ilce", yer_adi=True)), birim=bos(al("birim")),
                            teskilat=bos(al("teskilat")), adet=int(al("adet")),
                            nitelik=[n for n in nit if re.fullmatch(r"\d{4}", n)],
                            _diger=[n for n in nit if not re.fullmatch(r"\d{4}", n)], _sayfa=pno, _ham=ham)
    return out, yetim


# ---------------------------------------------------------------- puan tablosu
def puan_tablosu(yol):
    out, yetim = {}, []
    for pno, sayfa in enumerate(pymupdf.open(yol), 1):
        xs, satirlar = satir_bantlari(sayfa, re.compile(r"\d{9}"), yol, pno, yetim)
        for c, bw in satirlar:
            hs = defaultdict(list)
            for w in bw:
                hs[sutun_no(w[5], xs)].append(w)
            h = [hucre(hs[i]) for i in range(len(xs) - 1)]
            assert len(h) == 8, f"{yol} s.{pno}: {len(h)} sütun"
            sayi = lambda s: None if not s or set(s) <= {"-"} else float(s.replace(",", "."))
            assert c[4] not in out
            out[c[4]] = dict(ad=h[1], unvan=h[2], kont=int(h[3]), yer=int(h[4]), bos=int(h[5]), min=sayi(h[6]), max=sayi(h[7]),
                             _sayfa=pno, _ham=" | ".join(h))
    return out, yetim


# ---------------------------------------------------------------- nitelik / özel koşul sözlüğü
def sozluk(yol):
    """Kod -> [(metin, sayfa, satırlar)] (tüm geçişler) ve koda bağlanamayan bantlar."""
    out, yetim = defaultdict(list), []
    for pno, sayfa in enumerate(pymupdf.open(yol), 1):
        xs, satirlar = satir_bantlari(sayfa, re.compile(r"\d{4}"), yol, pno, yetim)
        for c, bw in satirlar:
            hw = [w for w in bw if sutun_no(w[5], xs) == 1]
            out[c[4]].append((hucre(hw), pno, [satir_metni(s) for s in satirlara(hw)]))
    return dict(out), yetim




def nitelik_metni(gecisler):
    """Ana okuyucuyla aynı anlam: harf içeren ilk metin."""
    for t, _, _ in gecisler:
        if re.search(r"[A-Za-zÇĞİÖŞÜçğıöşü]{3}", t):
            return t
    return None


# ---------------------------------------------------------------- karşılaştırma
def oku_hepsi():
    isler = {}
    with cf.ProcessPoolExecutor(8) as ex:
        for p in DONEMLER:
            for lv in DUZEYLER:
                isler[p, "tablo", lv] = ex.submit(kadro_tablosu, str(HAM / f"kpss{p}_tablo_{lv}.pdf"))
                isler[p, "nitelik", lv] = ex.submit(sozluk, str(HAM / f"kpss{p}_nitelik_{lv}.pdf"))
                if p == "2026-1":
                    isler[p, "puan", lv] = ex.submit(puan_tablosu, str(HAM / f"kpss{p}_puan_{lv}.pdf"))
            isler[p, "ozel", "kosullar"] = ex.submit(sozluk, str(HAM / f"kpss{p}_ozel_kosullar.pdf"))
        return {k: f.result() for k, f in isler.items()}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--ornek", type=int, default=0)
    ap.add_argument("--tohum", type=int, default=20261221)
    ap.add_argument("--dok")
    a = ap.parse_args()
    v = oku_hepsi()
    yetimler = []
    for k in list(v):
        if k[1] in ("tablo", "puan"):
            v[k], y = v[k]
            yetimler += y

    # kadro + puan alanları
    kayit = alan = 0
    fark, ek = [], []
    bagimsiz = {}
    ek_kurum = []
    for lv in DUZEYLER:
        yay = {(r["donem"], r["kod"]): r for r in json.loads((YAYIN / f"{lv}.json").read_text("utf-8"))}
        ben = {}
        for p in DONEMLER:
            pu = v.get((p, "puan", lv), (None,))
            for kod, r in v[p, "tablo", lv].items():
                s = pu.get(kod) if isinstance(pu, dict) else None
                if isinstance(pu, dict):
                    if s is None:
                        ek.append(f"{lv} {p} {kod}: puan tablosunda yok")
                    else:
                        if s["kont"] != r["adet"]:
                            ek.append(f"{lv} {p} {kod}: puan kontenjanı {s['kont']} ≠ kadro adedi {r['adet']}")
                        if s["unvan"] != r["unvan"]:
                            ek.append(f"{lv} {p} {kod}: puan tablosu unvanı '{s['unvan']}' ≠ '{r['unvan']}'")
                        if s["yer"] + s["bos"] != s["kont"]:
                            ek.append(f"{lv} {p} {kod}: yerleşen+boş ≠ kontenjan")
                if r["_diger"]:
                    ek.append(f"{lv} {p} {kod}: Nit sütunlarında 4 haneli olmayan değer {r['_diger']}")
                ben[p, kod] = dict(r, donem=p, kod=kod, yer=s["yer"] if s else None, min=s["min"] if s else None,
                                   max=s["max"] if s else None, _psayfa=s["_sayfa"] if s else None, _pham=s["_ham"] if s else None,
                                   seviye=lv)
                # Kadro tablosunda kesik basılan kurum adı (tek satırlık hücre): puan tablosundaki tam ad kesik adla başlıyorsa o beklenir
                if s:
                    tam_ad = " ".join(s["ad"].split(" / ")[0].split())
                    if tam_ad != r["kurum"] and tam_ad.startswith((r["kurum"] or "") + " "):
                        ben[p, kod]["kurum"] = tam_ad
                        ek_kurum.append((lv, p, kod, r["kurum"], tam_ad))
            if isinstance(pu, dict):
                fazla = set(pu) - set(v[p, "tablo", lv])
                if fazla:
                    ek.append(f"{lv} {p}: puan tablosunda olup kadro tablosunda olmayan {sorted(fazla)[:5]}")
        bagimsiz.update({(lv,) + k: x for k, x in ben.items()})
        for k in sorted(set(yay) ^ set(ben)):
            fark.append((lv, k, "KAYIT", "yayında" if k in yay else "bağımsız okumada", "yok"))
        for k in sorted(set(yay) & set(ben)):
            kayit += 1
            for f in ALANLAR + ("donem", "kod"):
                alan += 1
                if yay[k].get(f) != ben[k].get(f):
                    fark.append((lv, k, f, yay[k].get(f), ben[k].get(f)))
        # yayında başka alan var mı?
        bilinen = set(ALANLAR) | {"donem", "kod"}
        fazla_alan = {f for r in yay.values() for f in r} - bilinen
        if fazla_alan:
            ek.append(f"{lv}: karşılaştırılmayan yayın alanı {fazla_alan}")

    print(f"KADRO: {kayit} kayıt, {alan} alan karşılaştırıldı, {len(fark)} fark")
    print(f"KESİK KURUM ADI (puan tablosundaki tam adla beklenen): {len(ek_kurum)}",
          dict(Counter((x[3], x[4]) for x in ek_kurum)))
    for x in fark[:40]:
        print("  FARK", x)

    # geçmiş dönem: 2025/2 en küçük / en büyük puan dosyaları (kadro tablosu arşivde yok)
    gfark, gkayit, gorn = [], 0, []
    with cf.ProcessPoolExecutor(3) as ex:
        gv = {lv: ex.submit(puan_tablosu, str(HAM / f"kpss_2025-2_{lv}_minmax.pdf")) for lv in DUZEYLER if (HAM / f"kpss_2025-2_{lv}_minmax.pdf").exists()}
        gv = {lv: f.result() for lv, f in gv.items()}
    for lv, (pt, y) in gv.items():
        yetimler += y
        yay = {r["kod"]: r for r in json.loads((YAYIN / f"onceki_{lv}.json").read_text("utf-8"))}
        for k in sorted(set(yay) ^ set(pt)):
            gfark.append((lv, k, "KAYIT", k in yay, k in pt))
        for k in sorted(set(yay) & set(pt)):
            gkayit += 1
            x = pt[k]
            parca = [" ".join(t.split()) for t in x["ad"].rsplit(" / ", 2)]
            ben = dict(kurum=parca[0], il=parca[1] if len(parca) > 1 else None, teskilat=parca[2] if len(parca) > 2 else None,
                       unvan=x["unvan"], kont=x["kont"], yer=x["yer"], bos=x["bos"], min=x["min"], max=x["max"])
            for alan_adi, deger in ben.items():
                if yay[k].get(alan_adi) != deger:
                    gfark.append((lv, k, alan_adi, yay[k].get(alan_adi), deger))
            gorn.append((lv, k, x["_sayfa"], x["_ham"], yay[k]))
    print(f"GEÇMİŞ (2025/2 min-max): {gkayit} kayıt, {gkayit * 9} alan karşılaştırıldı, {len(gfark)} fark")
    # 2025/2 kadro tablosu (ilçe, nitelik kodları) ve nitelik sözlüğü: yayındaki onceki_* ve nitelik_kodlari["2025-2"] ile
    with cf.ProcessPoolExecutor(6) as ex:
        gt = {lv: ex.submit(kadro_tablosu, str(HAM / f"kpss2025-2_tablo_{lv}.pdf")) for lv in DUZEYLER}
        gn = {lv: ex.submit(sozluk, str(HAM / f"kpss2025-2_nitelik_{lv}.pdf")) for lv in DUZEYLER}
        gt = {lv: f.result() for lv, f in gt.items()}
        gn = {lv: f.result() for lv, f in gn.items()}
    tf0 = len(gfark)
    tkayit = 0
    for lv, (tb, y) in gt.items():
        yetimler += y
        yay = {r["kod"]: r for r in json.loads((YAYIN / f"onceki_{lv}.json").read_text("utf-8"))}
        for k in sorted(set(yay) ^ set(tb)):
            gfark.append((lv, "2025-2 tablo", k, "KAYIT", k in yay, k in tb))
        for k in sorted(set(yay) & set(tb)):
            tkayit += 1
            r = tb[k]
            if r["_diger"]:
                gfark.append((lv, "2025-2 tablo", k, "Nit sütununda 4 haneli olmayan", r["_diger"]))
            for alan_adi, deger in (("ilce", r["ilce"]), ("nitelik", r["nitelik"])):
                if yay[k].get(alan_adi) != deger:
                    gfark.append((lv, "2025-2 tablo", k, alan_adi, yay[k].get(alan_adi), deger))
            # kurumdan bağımsız alanlar sonuç dosyasıyla da tutmalı
            if (r["unvan"], r["il"], r["adet"]) != (yay[k]["unvan"], yay[k]["il"], yay[k]["kont"]):
                gfark.append((lv, "2025-2 tablo", k, "unvan/il/adet", (yay[k]["unvan"], yay[k]["il"], yay[k]["kont"]), (r["unvan"], r["il"], r["adet"])))
    w25 = {}
    for lv, (d, u) in gn.items():
        yetimler += u
        for kod, gec in d.items():
            t = nitelik_metni(gec)
            if t is not None:
                w25.setdefault(kod, t)
    yn25 = json.loads((YAYIN / "nitelik_kodlari.json").read_text("utf-8")).get("2025-2", {})
    for kod in sorted(set(yn25) | set(w25)):
        if yn25.get(kod) != w25.get(kod):
            gfark.append(("2025-2 nitelik", kod, yn25.get(kod), w25.get(kod)))
    print(f"GEÇMİŞ (2025/2 kadro tablosu): {tkayit} kayıt, {tkayit * 5} alan (ilçe, nitelik, unvan, il, adet); sözlük {len(set(yn25) | set(w25))} kod; {len(gfark) - tf0} fark")
    for x in gfark[:20]:
        print("  FARK", x)
    fark += gfark
    if a.dok:
        rnd = random.Random(a.tohum)
        for lv, k, sayfa, ham, r in sorted(rnd.sample(gorn, min(10, len(gorn)))):
            print(f"GORNEK|{lv}|{k}|{sayfa}|{ham}|{r['kurum']} / {r['il']} / {r['teskilat']} / {r['unvan']} / {r['kont']} / {r['yer']} / {r['bos']} / {r['min']} / {r['max']}")

    # nitelik sözlüğü
    yn = json.loads((YAYIN / "nitelik_kodlari.json").read_text("utf-8"))
    nf, nk, uyarilar, cakisma = [], 0, [], []
    sozluk_ben = {}
    for p in DONEMLER:
        w = {}
        for (pp, tur, ad), val in v.items():
            if pp != p or tur not in ("nitelik", "ozel"):
                continue
            d, u = val
            uyarilar += u
            for kod, gec in d.items():
                t = nitelik_metni(gec)
                if t is None:
                    continue
                farkli = {x[0] for x in gec if re.search(r"[A-Za-zÇĞİÖŞÜçğıöşü]{3}", x[0])}
                if len(farkli) > 1:
                    cakisma.append((p, ad, kod, sorted(farkli)))
                if kod in w and w[kod][0] != t:
                    cakisma.append((p, "dosyalar arası", kod, [w[kod][0], t]))
                w.setdefault(kod, (t, ad, gec[0][1], gec[0][2]))
        sozluk_ben[p] = w
        yp = yn.get(p, {})
        for kod in sorted(set(yp) | set(w)):
            nk += 1
            a_, b_ = yp.get(kod), w.get(kod, (None,))[0]
            if a_ != b_:
                nf.append((p, kod, a_, b_))
    print(f"NİTELİK: {nk} kod karşılaştırıldı ({ {p: len(sozluk_ben[p]) for p in DONEMLER} }), {len(nf)} metin farkı")
    for x in nf[:40]:
        print("  FARK", x)
    yetimler += uyarilar
    print(f"KODA BAĞLANAMAYAN BANT (taşan satır / birleşik hücre): {len(yetimler)}")
    for x in yetimler[:30]:
        print("  ", x)
    print(f"AYNI KOD İÇİN FARKLI METİN (aynı dönem): {len(cakisma)}")
    for x in cakisma[:20]:
        print("  ", x)
    # olası tire/heceleme ve harf sorunları (yayın metni üzerinde)
    tire = [(p, k, t) for p, w in yn.items() for k, t in w.items() if re.search(r"[a-zçğıöşü]- [a-zçğıöşü]", t)]
    print(f"OLASI HECELEME TİRESİ ('xx- yy'): {len(tire)}")
    for x in tire[:20]:
        print("  ", x)
    print(f"EK DENETİMLER: {len(ek)}")
    for x in ek[:40]:
        print("  ", x)

    if a.ornek:
        rnd = random.Random(a.tohum)
        anahtarlar = sorted(bagimsiz)
        sec = rnd.sample(anahtarlar, a.ornek)
        yayin = {}
        for lv in DUZEYLER:
            for r in json.loads((YAYIN / f"{lv}.json").read_text("utf-8")):
                yayin[lv, r["donem"], r["kod"]] = r
        print(f"\nORNEK (tohum {a.tohum}, {a.ornek} kayıt, {len(anahtarlar)} kayıt arasından)")
        for k in sorted(sec, key=lambda k: (DUZEYLER.index(k[0]), k[1], k[2])):
            b, y = bagimsiz[k], yayin.get(k)
            es = [f for f in ALANLAR if y is not None and y.get(f) == b.get(f)]
            print(json.dumps(dict(duzey=k[0], donem=k[1], kod=k[2], sayfa=b["_sayfa"], ham=b["_ham"],
                                  psayfa=b["_psayfa"], pham=b["_pham"], yayin=y, eslesen=len(es), alan=len(ALANLAR)),
                             ensure_ascii=False))
    if a.dok:
        pathlib.Path(a.dok).write_text(json.dumps(dict(
            kadro=[dict(x, seviye=k[0]) for k, x in bagimsiz.items()],
            nitelik={p: {k: dict(metin=t[0], dosya=t[1], sayfa=t[2], satirlar=t[3]) for k, t in w.items()} for p, w in sozluk_ben.items()},
        ), ensure_ascii=False), "utf-8")
    hs = subprocess.run([sys.executable, "-I", str(KOK_HESAP)], capture_output=True, text=True, encoding="utf-8")
    print("HESAP (bagimsiz_hesap.py):", "0 fark" if hs.returncode == 0 else hs.stdout + hs.stderr)
    return 1 if fark or nf or hs.returncode else 0


if __name__ == "__main__":
    sys.exit(main())
