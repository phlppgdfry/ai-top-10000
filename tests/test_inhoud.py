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

    def test_lengte_verraadt_het_antwoord_niet(self):
        """Geen enkele plaats op lengte (langste ... kortste) mag te vaak juist zijn."""
        for naam, vragen, grens in (("lessen", [v for x in self.d["lessen"] for v in x["vragen"]], 0.35), ("instaptest", self.d["instap"], 0.45)):
            plaatsen = [0] * 4
            for v in vragen:
                plaatsen[sorted(v["opties"], key=len, reverse=True).index(v["opties"][v["goed"]])] += 1
            self.assertLess(max(plaatsen) / len(vragen), grens, f"{naam}: {plaatsen}")

    def test_woordenlijst_en_plan(self):
        woorden = self.d["woorden"]
        self.assertEqual(len({w["woord"] for w in woorden}), len(woorden))
        self.assertTrue(all(1 <= w["les"] <= 24 for w in woorden))
        self.assertEqual((len(self.d["nummer1"]["criteria"]), len(self.d["nummer1"]["niveaus"])), (6, 5))  # logica.js rekent hierop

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
