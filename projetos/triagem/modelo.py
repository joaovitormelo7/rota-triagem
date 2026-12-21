"""Naive Bayes multinomial com suavização de Laplace."""
import re
from collections import Counter, defaultdict
from math import log

IGNORAR = set("a o e em do da de no na à ao meu minha por com como uma um não quero está".split())


def palavras(texto):
    return [p for p in re.findall(r"[^\W\d_]+", texto.casefold()) if p not in IGNORAR]


class Classificador:
    def __init__(self, exemplos):
        self.documentos = Counter()
        self.contagens = defaultdict(Counter)
        self.vocabulario = set()
        for categoria, frase in exemplos:
            termos = palavras(frase)
            self.documentos[categoria] += 1
            self.contagens[categoria].update(termos)
            self.vocabulario.update(termos)
        if not self.vocabulario:
            raise ValueError("O treino precisa de palavras úteis.")

    def prever(self, frase):
        termos = [p for p in palavras(frase) if p in self.vocabulario]
        if not termos:
            return "revisão humana"

        def pontuacao(categoria):
            frequencias = self.contagens[categoria]
            # Somar logaritmos evita multiplicar probabilidades muito pequenas.
            prior = self.documentos[categoria] / self.documentos.total()
            denominador = frequencias.total() + len(self.vocabulario)
            return log(prior) + sum(
                log((frequencias[p] + 1) / denominador) for p in termos
            )

        return max(self.documentos, key=pontuacao)
