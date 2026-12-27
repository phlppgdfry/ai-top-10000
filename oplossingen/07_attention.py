"""Attention met een masker (les 20): voorbeeldoplossing. Probeer het eerst zelf."""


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
    d = math.sqrt(len(K[0]))
    uitvoer, gewichten = [], []
    for i, q in enumerate(Q):
        einde = i + 1 if masker else len(K)
        scores = [sum(a * b for a, b in zip(q, k)) / d for k in K[:einde]]
        g = softmax(scores) + [0.0] * (len(K) - einde)
        gewichten.append(g)
        uitvoer.append([sum(w * v[m] for w, v in zip(g, V)) for m in range(len(V[0]))])
    return uitvoer, gewichten
