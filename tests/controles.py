"""Controles voor de code-oefeningen. Gebruik ze via oefen.py."""
import importlib.util
import os
import pathlib
import unittest

MAP = pathlib.Path(__file__).parent.parent / os.environ.get("OEFENMAP", "oefeningen")


def laad(naam):
    spec = importlib.util.spec_from_file_location("oefening_" + naam, MAP / f"{naam}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Basis(unittest.TestCase):
    naam = None

    def setUp(self):
        self.m = laad(self.naam)

    def bijna(self, a, b, plaatsen=3):
        self.assertEqual(len(a), len(b))
        for x, y in zip(a, b):
            self.assertAlmostEqual(x, y, plaatsen)


class Oefening01(Basis):
    naam = "01_tokens"

    def test_vindt_vaakste_paar(self):
        self.assertEqual(self.m.vaakste_paar(list("banaan")), ("a", "n"))

    def test_gelijke_stand_eerste_wint(self):
        self.assertEqual(self.m.vaakste_paar(list("xyz")), ("x", "y"))

    def test_te_kort_geeft_none(self):
        self.assertIsNone(self.m.vaakste_paar(["a"]))

    def test_voegt_samen(self):
        self.assertEqual(self.m.voeg_samen(list("banaan"), ("a", "n")), ["b", "an", "a", "an"])

    def test_geen_overlap(self):
        self.assertEqual(self.m.voeg_samen(list("aaa"), ("a", "a")), ["aa", "a"])


class Oefening02(Basis):
    naam = "02_wilson"

    def test_16_van_20(self):
        self.bijna(self.m.wilson(16, 20), (0.584, 0.919))

    def test_perfecte_score_is_niet_zeker(self):
        laag, hoog = self.m.wilson(10, 10)
        self.assertAlmostEqual(laag, 0.722, 3)
        self.assertLessEqual(hoog, 1.0)

    def test_geen_data(self):
        self.assertEqual(self.m.wilson(0, 0), (0.0, 1.0))

    def test_drie_op_rij(self):
        self.assertAlmostEqual(self.m.kans_op_rij(0.8, 3), 0.512)


class Oefening03(Basis):
    naam = "03_agentlus"

    @staticmethod
    def model(*stappen):
        rest, gezien = list(stappen), []

        def f(berichten):
            gezien.append([dict(b) for b in berichten])
            return rest.pop(0)
        return f, gezien

    def test_direct_antwoord(self):
        f, gezien = self.model({"antwoord": "hoi"})
        self.assertEqual(self.m.draai(f, {}, "zeg hoi"), "hoi")
        self.assertEqual(gezien[0], [{"rol": "gebruiker", "tekst": "zeg hoi"}])

    def test_toolresultaat_gaat_terug_naar_model(self):
        f, gezien = self.model({"tool": "tel", "invoer": {"a": 2, "b": 3}}, {"antwoord": "5"})
        self.assertEqual(self.m.draai(f, {"tel": lambda a, b: a + b}, "2+3"), "5")
        self.assertEqual(gezien[1][-1], {"rol": "tool", "naam": "tel", "tekst": "5"})

    def test_onbekende_tool_stopt_de_lus_niet(self):
        f, gezien = self.model({"tool": "wis_alles", "invoer": {}}, {"antwoord": "ok"})
        self.assertEqual(self.m.draai(f, {}, "x"), "ok")
        self.assertTrue(gezien[1][-1]["tekst"].startswith("FOUT:"))

    def test_fout_in_tool_stopt_de_lus_niet(self):
        f, gezien = self.model({"tool": "deel", "invoer": {}}, {"antwoord": "ok"})
        self.assertEqual(self.m.draai(f, {"deel": lambda: 1 / 0}, "x"), "ok")
        self.assertTrue(gezien[1][-1]["tekst"].startswith("FOUT:"))

    def test_limiet(self):
        teller = []

        def eindeloos(berichten):
            teller.append(1)
            return {"tool": "niets", "invoer": {}}
        self.assertEqual(self.m.draai(eindeloos, {"niets": lambda: ""}, "x", 3), "GESTOPT: limiet bereikt")
        self.assertEqual(len(teller), 3)


class Oefening04(Basis):
    naam = "04_zoeken"
    docs = {
        "retour": "Je kunt het product binnen 30 dagen terugsturen",
        "betaling": "Je kunt betalen met kaart of factuur",
        "levering": "Het product komt binnen 2 dagen",
    }

    def test_vindt_het_juiste(self):
        self.assertEqual(self.m.zoek("betalen met kaart", self.docs, 1), ["betaling"])

    def test_zeldzaam_woord_telt_zwaarder(self):
        self.assertEqual(self.m.zoek("product terugsturen", self.docs)[0], "retour")

    def test_geen_treffer(self):
        self.assertEqual(self.m.zoek("vakantie", self.docs), [])

    def test_gelijke_score_op_naam(self):
        self.assertEqual(self.m.zoek("kunt", self.docs), ["betaling", "retour"])

    def test_recall(self):
        vragen = [("kaart", "betaling"), ("vakantie", "levering")]
        self.assertEqual(self.m.recall_bij_k(vragen, self.docs, 1), 0.5)


class Oefening05(Basis):
    naam = "05_softmax"

    def test_kansen(self):
        self.bijna(self.m.softmax([2, 1, 0]), [0.665, 0.245, 0.090])

    def test_lage_temperatuur(self):
        self.bijna(self.m.softmax([2, 1, 0], 0.5), [0.867, 0.117, 0.016])

    def test_grote_scores_geven_geen_fout(self):
        self.bijna(self.m.softmax([1000, 1000]), [0.5, 0.5])

    def test_verlies(self):
        self.assertAlmostEqual(self.m.verlies([0, 0], 0), 0.693, 3)


class Oefening06(Basis):
    naam = "06_leren"

    def test_een_stap(self):
        self.bijna(self.m.leer([2], [6], 0.1, 1), (2.4, 1.2))

    def test_vindt_de_lijn(self):
        self.bijna(self.m.leer([0, 1, 2, 3], [1, 3, 5, 7], 0.05, 3000), (2, 1), 2)

    def test_nul_stappen(self):
        self.assertEqual(tuple(self.m.leer([1], [1], 0.1, 0)), (0, 0))


class Oefening07(Basis):
    naam = "07_attention"
    Q = K = [[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]]
    V = [[1.0], [2.0], [3.0]]

    def test_eerste_token_ziet_alleen_zichzelf(self):
        uit, g = self.m.attention(self.Q, self.K, self.V)
        self.bijna(g[0], [1, 0, 0])
        self.bijna(uit[0], [1])

    def test_gewichten_zijn_samen_1(self):
        for masker in (True, False):
            for rij in self.m.attention(self.Q, self.K, self.V, masker)[1]:
                self.assertEqual(len(rij), 3)
                self.assertAlmostEqual(sum(rij), 1)

    def test_schaling(self):
        _, g = self.m.attention(self.Q, self.K, self.V)
        self.bijna(g[1], [0.330, 0.670, 0])

    def test_zonder_masker(self):
        uit, _ = self.m.attention([[0.0, 0.0]] * 3, self.K, self.V, False)
        self.bijna(uit[0], [2])


class Oefening08(Basis):
    naam = "08_eerlijk_splitsen"

    def test_groep_blijft_samen(self):
        rijen = [{"patient": p, "nr": i} for i, p in enumerate(["p1", "p2", "p3", "p3", "p1"])]
        training, test = self.m.splits_per_groep(rijen, "patient", {"p3"})
        self.assertEqual([r["nr"] for r in training], [0, 1, 4])
        self.assertEqual([r["nr"] for r in test], [2, 3])

    def test_schaal_gebruikt_alleen_training(self):
        a, b = self.m.schaal([0, 2], [100])
        self.bijna(a, [-1, 1])
        self.bijna(b, [99])

    def test_geen_spreiding(self):
        self.assertEqual(self.m.schaal([5, 5], [6]), ([0, 0], [1]))

    def test_precision_recall(self):
        echt = [True] * 10 + [False] * 5
        voorspeld = [True] * 6 + [False] * 4 + [True] * 2 + [False] * 3
        self.bijna(self.m.precision_recall(echt, voorspeld), (0.75, 0.6))

    def test_niets_gemeld(self):
        self.assertEqual(self.m.precision_recall([True], [False]), (0.0, 0.0))
