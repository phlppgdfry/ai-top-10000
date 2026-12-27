"""Attention met een masker (les 20)

Vul de functies in. Controleer met: python3 oefen.py 07
"""


import math


def softmax(scores):
    top = max(scores)
    e = [math.exp(x - top) for x in scores]
    return [x / sum(e) for x in e]


def attention(Q, K, V, masker=True):
    """Q, K en V zijn lijsten met één vector per token. Geef (uitvoer, gewichten).

    score[i][j] = inproduct(Q[i], K[j]) / wortel(lengte van een key)
    masker=True: token i mag niet kijken naar j > i. Dat gewicht is precies 0.
    gewichten[i] = softmax over de toegelaten scores (één gewicht per token)
    uitvoer[i] = gewogen gemiddelde van V
    """
    raise NotImplementedError("Jouw beurt")
