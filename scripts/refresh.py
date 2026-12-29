"""Build a source-verified economic data page. No external packages or API keys."""
import datetime as dt
import html
from html.parser import HTMLParser
import json
import math
import pathlib
import re
import sys
import urllib.request
from urllib.parse import urljoin, urlparse

INDICATORS = (
    ("SP.POP.TOTL", "Population", "population"),
    ("NY.GDP.MKTP.CD", "GDP (current US$)", "gdp"),
    ("NY.GDP.MKTP.KD.ZG", "Real GDP growth", "percent"),
    ("NY.GDP.PCAP.CD", "GDP per capita (current US$)", "dollars"),
    ("FP.CPI.TOTL.ZG", "Consumer price inflation", "percent"),
    ("IT.NET.USER.ZS", "Internet use (% of people)", "percent"),
    ("BX.KLT.DINV.WD.GD.ZS", "FDI net inflows (% of GDP)", "percent"),
)
FACTSHEET_LIST = "https://www.gov.uk/government/statistics/trade-and-investment-factsheets-partner-names-beginning-with-g-to-i"
COUNTRIES = ("GBR", "IND")
TODAY = dt.datetime.now(dt.timezone.utc).date()

def get(url):
    request = urllib.request.Request(url, headers={"User-Agent": "MarketLens data refresh (official public statistical sources)"})
    with urllib.request.urlopen(request, timeout=45) as response:
        return response.read(10_000_000)

def get_indicator(code, getter=get):
    url = f"https://api.worldbank.org/v2/country/GBR;IND/indicator/{code}?source=2&date={TODAY.year-10}:{TODAY.year}&format=json&per_page=100"
    payload = json.loads(getter(url))
    if not isinstance(payload, list) or len(payload) != 2 or not isinstance(payload[1], list):
        raise ValueError(f"Invalid official API response for {code}")
    records = {country: {} for country in COUNTRIES}
    for row in payload[1]:
        country, year, val = row.get("countryiso3code"), row.get("date"), row.get("value")
        if country not in records or row.get("indicator", {}).get("id") != code or val is None:
            continue
        if not isinstance(year, str) or not year.isdecimal() or not TODAY.year-10 <= int(year) <= TODAY.year:
            continue
        if isinstance(val, bool) or not isinstance(val, (float, int)) or not math.isfinite(val):
            raise ValueError(f"Invalid numerical observation for {code}")
        if code in {"SP.POP.TOTL", "NY.GDP.MKTP.CD", "NY.GDP.PCAP.CD"} and val <= 0:
            raise ValueError(f"Nonpositive observation for {code}")
        if code == "IT.NET.USER.ZS" and not 0 <= val <= 100:
            raise ValueError("Internet use must be in 0–100%")
        records[country][int(year)] = val
    common = set(records["GBR"]) & set(records["IND"])
    if not common:
        raise ValueError(f"No common verified observation year for {code}")
    year = max(common)
    return (year, records["GBR"][year], records["IND"][year])

class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
    def handle_starttag(self, tag, attrs):
        if tag == "a":
            href = dict(attrs).get("href")
            if href:
                self.links.append(urljoin(FACTSHEET_LIST, href))

def get_factsheet(getter=get):
    parser = LinkParser()
    parser.feed(getter(FACTSHEET_LIST).decode("utf-8"))
    found = []
    for url in parser.links:
        u = urlparse(url)
        if u.scheme != "https" or u.hostname != "assets.publishing.service.gov.uk":
            continue
        match = re.search(r"/india-trade-and-investment-factsheet-(\d{4}-\d{2}-\d{2})\.pdf$", u.path, re.I)
        if match:
            try:
                release = dt.date.fromisoformat(match.group(1))
            except ValueError:
                continue
            if release <= TODAY:
                found.append((release, url))
    if not found:
        raise ValueError("Could not identify a dated India factsheet on the official publication page")
    return max(found)

def fmt(kind, value):
    if kind == "population":
        return f"{value/1e9:.2f}bn" if value >= 1e9 else f"{value/1e6:.2f}m"
    if kind == "gdp":
        return f"${value/1e12:.2f}tn"
    if kind == "dollars":
        return f"${value:,.0f}"
    return f"{value:.2f}%"

def render(rows, factsheet, checked):
    esc = html.escape
    trs = []
    for (code, label, kind), (year, uk, india) in rows:
        source = f"https://data.worldbank.org/indicator/{code}?locations=GB-IN"
        trs.append(f'<tr><td><a href="{source}">{esc(label)}</a></td><td class="num">{esc(fmt(kind,uk))}</td><td class="num">{esc(fmt(kind,india))}</td><td class="num">{year}</td></tr>')
    if factsheet:
        release, url = factsheet
        release_text = f'<p>Latest identified release: <b>{release:%d %b %Y}</b>.</p><p><a href="{esc(url,quote=True)}">Read the official India factsheet (PDF)</a></p>'
    else:
        release_text = '<p>The official PDF could not be identified automatically during this check. Consult the publication listing; no replacement trade figures were inferred.</p>'
    return f"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Economic data updates | MarketLens</title><link rel="stylesheet" href="style.css?v=5">
<style>body{{background:#f7f8f7}}.watch{{max-width:1050px;margin:0 auto;padding:clamp(16px,4vw,44px)}}.watch header{{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:30px;flex-wrap:wrap}}.watch h1{{margin:8px 0 10px}}.watch .panel{{margin:18px 0}}.watch table{{width:100%}}.watch footer{{margin-top:24px}}.watch a{{text-decoration:underline;text-underline-offset:3px}}.watch .table-wrap{{overflow-x:auto}}.watch .navback{{font-size:14px}}</style>
</head><body><main class="watch">
<header><a class="brand" href="index.html#overview">Market<span class="brand-accent">Lens</span><small>UK / INDIA</small></a><a class="navback" href="index.html#markets">Back to MarketLens</a></header>
<div class="page-head"><div><div class="kicker">OFFICIAL DATA MONITOR</div><h1>Economic data updates</h1><p>Latest comparable observations for the United Kingdom and India, automatically checked weekly.</p></div><span class="period">Last successful data check · {checked:%d %b %Y} UTC</span></div>
<section class="panel"><h2>World Bank economic indicators</h2><p class="section-sub">Each row uses the newest year available for both countries; years can differ between indicators.</p><div class="table-wrap"><table><thead><tr><th>Indicator</th><th class="num">United Kingdom</th><th class="num">India</th><th class="num">Year</th></tr></thead><tbody>{"".join(trs)}</tbody></table></div><p class="source-note">Source: World Bank World Development Indicators, database 2. Click an indicator for its official definition and dataset. Figures rounded for display; observations may be revised.</p></section>
<section class="panel"><h2>UK–India trade and investment factsheet</h2>{release_text}<p><a href="{FACTSHEET_LIST}">Official publication listing</a></p><p class="source-note">A release link is not a verification of every number in the report. The main dashboard's trade statistics, policy research and competitor profiles retain their own research snapshot dates and are updated separately after review.</p></section>
<footer>MarketLens · Anadhya Kanodia</footer></main></body></html>"""

def main():
    rows = [(entry, get_indicator(entry[0])) for entry in INDICATORS]
    try:
        factsheet = get_factsheet()
    except Exception as error:
        print(f"Factsheet identification unavailable: {error}", file=sys.stderr)
        factsheet = None
    output = pathlib.Path(sys.argv[1])
    output.write_text(render(rows, factsheet, TODAY), encoding="utf-8")
    print(f"Validated {len(rows)} indicators for both countries: {output}")

if __name__ == "__main__":
    main()
