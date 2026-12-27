"""Gradient descent (les 19): voorbeeldoplossing. Probeer het eerst zelf."""


def leer(xs, ys, leersnelheid=0.01, stappen=1000):
    """Vind w en b voor: voorspelling = w * x + b. Start met w = 0 en b = 0.

    fout_i   = w * x_i + b - y_i
    helling_w = gemiddelde van 2 * fout_i * x_i
    helling_b = gemiddelde van 2 * fout_i
    Bereken beide hellingen eerst en pas daarna w en b tegelijk aan.
    Geef (w, b) terug.
    """
    w = b = 0.0
    n = len(xs)
    for _ in range(stappen):
        fouten = [w * x + b - y for x, y in zip(xs, ys)]
        helling_w = sum(2 * f * x for f, x in zip(fouten, xs)) / n
        helling_b = sum(2 * f for f in fouten) / n
        w -= leersnelheid * helling_w
        b -= leersnelheid * helling_b
    return w, b
