import datetime as dt
import json
import pathlib
import sys
import tempfile
import unittest

ROOT = pathlib.Path(__file__).parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import build  # noqa: E402
import radar  # noqa: E402


class Inhoud(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.uit = pathlib.Path(cls.tmp.name) / "dist"
        cls.d = build.bouw(cls.uit)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_24_lessen_met_5_vragen(self):
        self.assertEqual([x["nr"] for x in self.d["lessen"]], list(range(1, 25)))
        for les in self.d["lessen"]:
            self.assertEqual(les["fase"], (les["nr"] - 1) // 4 + 1)
            self.assertEqual(len(les["vragen"]), 5, les["nr"])

    def test_instaptest_3_per_fase(self):
        self.assertEqual([v["fase"] for v in self.d["instap"]], [f for f in range(1, 7) for _ in range(3)])

    def test_markdown_lijsten_zijn_echte_lijsten(self):
        for les in self.d["lessen"]:
            self.assertNotRegex(les["html"], r"<p>[^<]*\n(- |\d+\. )", les["nr"])
            self.assertNotIn("```", les["html"])

    def test_juiste_antwoord_is_niet_steeds_het_langste(self):
        vragen = [v for x in self.d["lessen"] for v in x["vragen"]]
        langste = sum(len(v["opties"][v["goed"]]) == max(map(len, v["opties"])) for v in vragen)
        self.assertLess(langste / len(vragen), 0.45)

    def test_vind_de_fout(self):
        for s in self.d["vindfout"]:
            self.assertIn(s["fout"], range(len(s["delen"])))

    def test_leerplan_voor_de_coach(self):
        self.assertEqual(len(json.loads((self.uit / "leerplan.json").read_text())), 24)


class Radar(unittest.TestCase):
    sinds = dt.datetime(2026, 1, 1, tzinfo=dt.timezone.utc)

    def test_rss_en_atom(self):
        rss = b"<rss><channel><item><title>A &amp;lt;b&amp;gt;x&amp;lt;/b&amp;gt;</title><link>https://a.be/1</link><pubDate>Mon, 05 Jan 2026 10:00:00 GMT</pubDate></item></channel></rss>"
        atom = b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>B</title><link href="https://a.be/2"/><updated>2026-01-06T00:00:00Z</updated></entry></feed>'
        self.assertEqual(radar.lees_feed(rss, self.sinds, 5), [{"titel": "A x", "url": "https://a.be/1", "datum": "2026-01-05"}])
        self.assertEqual(radar.lees_feed(atom, self.sinds, 5)[0]["url"], "https://a.be/2")

    def test_weigert_vreemde_links_en_oud_nieuws(self):
        for link, jaar in (("javascript:alert(1)", 2026), ("https://a.be", 2020)):
            rss = f"<rss><item><title>A</title><link>{link}</link><pubDate>{jaar}-01-05T00:00:00Z</pubDate></item></rss>"
            self.assertEqual(radar.lees_feed(rss, self.sinds, 5), [])


if __name__ == "__main__":
    unittest.main()
