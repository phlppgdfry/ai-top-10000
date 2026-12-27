#!/usr/bin/env python3
"""Haalt titels en links van vaste nieuwsbronnen op. Geen AI, geen sleutels."""
import datetime as dt
import html
import json
import pathlib
import re
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

DOEL = pathlib.Path(__file__).parent.parent / "data/radar.json"
BRONNEN = [
    # naam, soort, adres, maximum per week
    ("Simon Willison", "Praktijk", "https://simonwillison.net/atom/everything/", 4),
    ("Hamel Husain", "Praktijk", "https://hamel.dev/index.xml", 2),
    ("Claude Code", "Tools", "https://github.com/anthropics/claude-code/releases.atom", 1),
    ("Hugging Face", "Open modellen", "https://huggingface.co/blog/feed.xml", 3),
    ("OpenAI", "Labs", "https://openai.com/news/rss.xml", 3),
    ("Google AI", "Labs", "https://blog.google/technology/ai/rss/", 3),
]
MAX_BYTES = 8_000_000


def tekst(item, *namen):
    for kind in item:
        if kind.tag.rsplit("}", 1)[-1] in namen and (kind.text or "").strip():
            return kind.text.strip()
    return ""


def link(item):
    for kind in item:
        if kind.tag.rsplit("}", 1)[-1] == "link":
            if kind.get("href") and kind.get("rel", "alternate") == "alternate":
                return kind.get("href")
            if (kind.text or "").strip():
                return kind.text.strip()
    return ""


def datum(ruw):
    try:
        d = dt.datetime.fromisoformat(ruw.replace("Z", "+00:00"))
    except ValueError:
        try:
            d = parsedate_to_datetime(ruw)
        except (TypeError, ValueError):
            return None
    return d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)


def lees_feed(xml, sinds, maximum):
    items = []
    for el in ET.fromstring(xml).iter():
        if el.tag.rsplit("}", 1)[-1] not in ("item", "entry"):
            continue
        d = datum(tekst(el, "published", "pubDate", "updated", "date"))
        titel = " ".join(re.sub(r"<[^>]+>", " ", html.unescape(tekst(el, "title"))).split())
        url = link(el)
        if d and d >= sinds and titel and url.startswith("https://"):
            items.append({"titel": titel[:160], "url": url, "datum": d.date().isoformat()})
    return sorted(items, key=lambda i: i["datum"], reverse=True)[:maximum]


def main():
    nu = dt.datetime.now(dt.timezone.utc)
    sinds, items, fouten = nu - dt.timedelta(days=8), [], []
    for naam, soort, url, maximum in BRONNEN:
        try:
            vraag = urllib.request.Request(url, headers={"User-Agent": "ai-leerroute-radar/1.0"})
            with urllib.request.urlopen(vraag, timeout=20) as r:
                xml = r.read(MAX_BYTES + 1)
            if len(xml) > MAX_BYTES:
                raise ValueError("bestand te groot")
            items += [{**i, "bron": naam, "soort": soort} for i in lees_feed(xml, sinds, maximum)]
        except Exception as fout:  # één kapotte bron mag de rest niet stoppen
            fouten.append(naam)
            print(f"{naam}: {fout}")
    if len(fouten) == len(BRONNEN):
        raise SystemExit("Geen enkele bron bereikbaar. De oude radar blijft staan.")
    DOEL.write_text(json.dumps({"bijgewerkt": nu.date().isoformat(), "mislukt": fouten, "items": items}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(items)} berichten, mislukt: {fouten or 'geen'}")


if __name__ == "__main__":
    main()
