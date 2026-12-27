#!/usr/bin/env python3
"""Controleer je code-oefeningen, zonder AI en zonder internet.

python3 oefen.py            overzicht van alle oefeningen
python3 oefen.py 02         controleer oefening 2
python3 oefen.py --oplossing    controleer de voorbeeldoplossingen (voor CI)
"""
import os
import pathlib
import sys
import unittest

HIER = pathlib.Path(__file__).parent
sys.path.insert(0, str(HIER / "tests"))


def main(args):
    if "--oplossing" in args:
        os.environ["OEFENMAP"] = "oplossingen"
        args = [a for a in args if a != "--oplossing"]
    import controles

    namen = sorted(p.stem for p in (HIER / "oefeningen").glob("[0-9]*.py"))
    if args:
        namen = [n for n in namen if n.startswith(args[0].zfill(2))]
        if not namen:
            print("Deze oefening bestaat niet.")
            return 2
    alles_goed = True
    for naam in namen:
        suite = unittest.defaultTestLoader.loadTestsFromTestCase(getattr(controles, "Oefening" + naam[:2]))
        resultaat = unittest.TestResult()
        suite.run(resultaat)
        mis = resultaat.failures + resultaat.errors
        alles_goed &= not mis
        print(f"{'✅' if not mis else '⬜'} {naam}: {resultaat.testsRun - len(mis)}/{resultaat.testsRun} controles goed")
        if args:
            for test, spoor in mis:
                print(f"   - {test._testMethodName[5:].replace('_', ' ')}: {spoor.strip().splitlines()[-1]}")
    return 0 if alles_goed else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
