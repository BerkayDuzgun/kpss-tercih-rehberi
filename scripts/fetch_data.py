"""scripts/sources.json içindeki resmi dosyaları data/raw/ klasörüne indirir.

Kullanım: py -3 scripts/fetch_data.py [--force]
Yeni dönem açıklandığında yalnızca sources.json güncellenir.
"""
import datetime as dt
import hashlib
import json
import pathlib
import sys
import time
from urllib.parse import urlparse

import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
MAGIC = {".pdf": b"%PDF", ".xlsx": b"PK\x03\x04", ".xls": b"\xd0\xcf\x11\xe0"}


class Blocked(Exception):
    """Sunucu erişimi reddetti; engel aşılmaya çalışılmaz."""


def valid(name: str, body: bytes) -> bool:
    return len(body) > 5000 and body.startswith(MAGIC[pathlib.Path(name).suffix])


def fetch(src: dict, force: bool) -> dict:
    path = RAW / src["file"]
    if force or not path.exists() or not valid(path.name, path.read_bytes()):
        r = requests.get(src["url"], timeout=60, headers={"User-Agent": "kpss-tercih-rehberi-veri-betigi/1.0"})
        if r.status_code in (403, 418, 429) or b"Eri\xc5\x9fim Engellendi" in r.content:
            raise Blocked("sunucu erişimi engelledi")
        r.raise_for_status()
        if not valid(path.name, r.content):
            raise ValueError("beklenen dosya türü gelmedi")
        tmp = path.with_suffix(path.suffix + ".part")
        tmp.write_bytes(r.content)
        tmp.replace(path)
    body = path.read_bytes()
    when = dt.datetime.fromtimestamp(path.stat().st_mtime).isoformat(timespec="seconds")
    return {**src, "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest(), "downloaded": when}


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    RAW.mkdir(parents=True, exist_ok=True)
    sources = json.loads((ROOT / "scripts" / "sources.json").read_text("utf-8"))
    sources.sort(key=lambda s: bool(s.get("optional")))  # zorunlu dosyalar önce
    done, failed, blocked = [], [], set()
    for s in sources:
        host = urlparse(s["url"]).netloc
        existed = (RAW / s["file"]).exists() and "--force" not in sys.argv
        try:
            if host in blocked and not existed:
                raise Blocked("bu sunucu engellediği için istek gönderilmedi")
            done.append(fetch(s, "--force" in sys.argv))
            print(f"OK    {s['file']}  {done[-1]['bytes']:,} bayt")
        except Exception as e:
            if isinstance(e, Blocked):
                blocked.add(host)
            if not s.get("optional"):
                failed.append(s)
            print(f"{'İSTEĞE BAĞLI' if s.get('optional') else 'HATA'}  {s['file']}: {e}\n      Elle indirin: {s['url']}\n      Konum: data/raw/{s['file']}")
        if not existed:
            time.sleep(5)  # sunucuyu yormamak için
    done.sort(key=lambda s: s["file"])
    (RAW / "manifest.json").write_text(json.dumps(done, ensure_ascii=False, indent=1), "utf-8")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
