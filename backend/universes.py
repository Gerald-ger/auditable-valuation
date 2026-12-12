"""Index member lists for the Screener's presets, and the tool that refreshes them.

The app never calls this at runtime. The lists ship as `frontend/src/universes.json`,
each with the date it was read and where from, because an index changes at its
reviews and a list with no date looks current long after it is not. To refresh:

    python -m backend.universes

which reads the two sources below, prints which members came and went, and
rewrites the file. Standard library only, so it runs from a fresh checkout.

**Sources, and why each.** Measured 2026-12-12.

- **Hang Seng Index:** the constituent feed behind the index's own page on
  hsi.com.hk (Hang Seng Indexes Company, the index provider). It returns the full
  list with a timestamp and the provider's own count, 95 on that date, which the
  parser checks the list against. The address is the site's own data request,
  not a documented API, so it can move; when it does, the index's page
  https://www.hsi.com.hk/en-hk/indexes/all-indexes/index-details/?seriesCode=hsi
  is where to find the new one.
- **Dow Jones Industrial Average:** the daily holdings file of SPDR's DIA, the
  ETF that holds every member of the index. S&P Dow Jones Indices does not
  publish the list in a machine-readable form; DIA's holdings on 2026-12-10
  matched its June 2026 announcement that Alphabet replaced Verizon.

**Tickers only.** The file holds each list's tickers, its date and its source,
and no company names. Which companies make up an index is what the index
provider announces in its own press releases; the names in the two feeds are
the providers' own text, and the Screener does not need them. They are printed
when the tool runs, next to each ticker that joined, to check a change by eye.
"""
from __future__ import annotations

import io
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime
from pathlib import Path

HSI_URL = ("https://www.hsi.com.hk/api/wsit-hsi-ddoc-ea-public-website-proxy/v1/"
           "product-data/pub/constituent/metadata/v2?data=rt&seriesCode=hsi&language=en-hk")
DIA_URL = ("https://www.ssga.com/us/en/intermediary/library-content/products/fund-data/"
           "etfs/us/holdings-daily-us-en-dia.xlsx")
HSI_INDEX_CODE = "00001.00"
DOW_MEMBERS = 30

OUT = Path(__file__).resolve().parent.parent / "frontend" / "src" / "universes.json"

# What a ticker in each list must look like: four digits and .HK as yfinance
# spells a Hong Kong listing, and a US symbol with an optional class suffix.
HK_TICKER = re.compile(r"^\d{4}\.HK$")
US_TICKER = re.compile(r"^[A-Z]{1,5}(-[A-Z])?$")


def hk_ticker(stock_code: str) -> str:
    """'1' -> '0001.HK', the form yfinance uses for a Hong Kong listing."""
    code = int(stock_code)
    if not 0 < code < 10000:
        raise ValueError(f"not a four-digit Hong Kong stock code: {stock_code!r}")
    return f"{code:04d}.HK"


def parse_hsi(payload: dict) -> dict:
    """The Hang Seng Index's members from the provider's feed, checked against its count."""
    data = payload["data"]
    rows = data["viewConsDetail"][HSI_INDEX_CODE]
    count = next(c["count"] for c in data["numOfConsList"] if c["indexCode"] == HSI_INDEX_CODE)
    members = sorted(({"ticker": hk_ticker(r["stockCode"]), "name": r["stockName"]}
                      for r in rows if r.get("isDummy") != "Y"),
                     key=lambda m: m["ticker"])
    if len(members) != count or len({m["ticker"] for m in members}) != count:
        raise ValueError(f"the feed lists {len(members)} members but counts {count}")
    stamps = {r["dateTime"][:10] for r in rows}
    if len(stamps) != 1:
        raise ValueError(f"members carry more than one date: {sorted(stamps)}")
    return {"as_of": stamps.pop(), "members": members}


def xlsx_rows(content: bytes) -> list[list[str]]:
    """Every row of the first sheet of an .xlsx, as strings."""
    ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    t = "{%s}t" % ns["m"]
    with zipfile.ZipFile(io.BytesIO(content)) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", ns):
                shared.append("".join(x.text or "" for x in si.iter(t)))
        sheet = sorted(n for n in z.namelist() if re.match(r"xl/worksheets/sheet\d+\.xml$", n))[0]
        rows = []
        for row in ET.fromstring(z.read(sheet)).iter("{%s}row" % ns["m"]):
            cells = []
            for c in row.findall("m:c", ns):
                v, inline = c.find("m:v", ns), c.find("m:is", ns)
                if c.get("t") == "s" and v is not None:
                    cells.append(shared[int(v.text)])
                elif inline is not None:
                    cells.append("".join(x.text or "" for x in inline.iter(t)))
                else:
                    cells.append(v.text if v is not None and v.text else "")
            rows.append(cells)
        return rows


def parse_dia(rows: list[list[str]]) -> dict:
    """The Dow's 30 members from DIA's holdings: the rows under the header, less cash."""
    as_of = None
    for row in rows:
        if row and row[0].startswith("Holdings:") and len(row) > 1:
            as_of = datetime.strptime(row[1].replace("As of", "").strip(), "%d-%b-%Y").date()
    header = next(i for i, row in enumerate(rows) if row[:2] == ["Name", "Ticker"])
    members = []
    for row in rows[header + 1:]:
        if len(row) < 2 or not row[0]:
            break
        ticker = row[1].strip()
        if ticker in ("", "-"):  # the cash line
            continue
        members.append({"ticker": ticker.replace(".", "-"), "name": row[0].strip()})
    members.sort(key=lambda m: m["ticker"])
    if as_of is None:
        raise ValueError("no 'Holdings: As of' date in the DIA file")
    if len(members) != DOW_MEMBERS:
        raise ValueError(f"DIA holds {len(members)} stocks, not the Dow's {DOW_MEMBERS}")
    return {"as_of": as_of.isoformat(), "members": members}


def _get(url: str) -> bytes:
    # A browser-like agent because both sites refuse a bare client; nothing about
    # who runs this is sent.
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def _entry(parsed: dict) -> dict:
    """A parsed list as the file keeps it: its date and its tickers, no names."""
    return {"as_of": parsed["as_of"], "members": [m["ticker"] for m in parsed["members"]]}


def build(hsi: dict, dow: dict) -> dict:
    """The file the Screener reads, in its order of presets."""
    return {
        "hsi": {
            "label": "Hang Seng Index",
            "source": "Hang Seng Indexes Company, constituent list on hsi.com.hk",
            "source_url": "https://www.hsi.com.hk/en-hk/indexes/all-indexes/index-details/?seriesCode=hsi",
            **_entry(hsi),
        },
        "dow30": {
            "label": "Dow Jones 30",
            "source": "Holdings of the SPDR Dow Jones Industrial Average ETF (DIA)",
            "source_url": "https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-dow-jones-industrial-average-etf-trust-dia",
            **_entry(dow),
        },
    }


def changes(old: dict, new: dict, names: dict[str, str] | None = None) -> list[str]:
    """One line per list: which tickers joined and which left. A ticker that
    joined is shown with its name from the feed, when one is given."""
    names = names or {}
    lines = []
    for key, fresh in new.items():
        before = set(old.get(key, {}).get("members", []))
        after = set(fresh["members"])
        added = [f"{t} ({names[t]})" if t in names else t for t in sorted(after - before)]
        lines.append(f"{fresh['label']} as of {fresh['as_of']}: {len(after)} members; "
                     f"added {added or 'none'}, "
                     f"removed {sorted(before - after) or 'none'}")
    return lines


def main() -> int:
    hsi = parse_hsi(json.loads(_get(HSI_URL)))
    dow = parse_dia(xlsx_rows(_get(DIA_URL)))
    fresh = build(hsi, dow)
    names = {m["ticker"]: m["name"] for m in hsi["members"] + dow["members"]}
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    for line in changes(old, fresh, names):
        print(line)
    OUT.write_text(json.dumps(fresh, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
