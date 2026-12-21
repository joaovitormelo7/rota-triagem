"""Treine com exemplos fictícios e classifique uma frase ou avalie o modelo."""
import argparse
import csv
from pathlib import Path

from .modelo import Classificador


def carregar(nome):
    with Path(__file__).with_name(nome).open(encoding="utf-8") as arquivo:
        return [(linha["categoria"], linha["texto"]) for linha in csv.DictReader(arquivo)]


def avaliar(modelo, exemplos):
    acertos = 0
    for esperado, frase in exemplos:
        previsto = modelo.prever(frase)
        if previsto == esperado:
            acertos += 1
        else:
            print(f"  {frase!r} → {previsto} (esperado {esperado})")
    total = len(exemplos)
    comum = modelo.documentos.most_common(1)[0][0]
    referencia = sum(rotulo == comum for rotulo, _ in exemplos)
    print(f"Naive Bayes  {acertos}/{total} ({acertos/total:.1%})")
    print(f"Sempre prever {comum}  {referencia}/{total} ({referencia/total:.1%})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frase", nargs="?", help="Chamado entre aspas. Omita para avaliar.")
    args = parser.parse_args()
    modelo = Classificador(carregar("treino.csv"))
    if args.frase is None:
        avaliar(modelo, carregar("teste.csv"))
    else:
        print(modelo.prever(args.frase))
