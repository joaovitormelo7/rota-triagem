import unittest

from projetos.triagem.__main__ import carregar
from projetos.triagem.modelo import Classificador, palavras


class TestTriagem(unittest.TestCase):
    def setUp(self):
        self.treino = carregar("treino.csv")
        self.modelo = Classificador(self.treino)

    def test_normalizacao(self):
        self.assertEqual(palavras("Meu CARTÃO!!!"), ["cartão"])

    def test_categorias(self):
        for frase, classe in [("Esqueci a senha", "acesso"),
                              ("Pagar o boleto", "pagamento"),
                              ("Rastrear meu pedido", "entrega")]:
            with self.subTest(frase=frase):
                self.assertEqual(self.modelo.prever(frase), classe)

    def test_sem_evidencia(self):
        for frase in ["", "???", "Banana azul"]:
            self.assertEqual(self.modelo.prever(frase), "revisão humana")

    def test_sem_dados(self):
        with self.assertRaises(ValueError):
            Classificador([])

    def test_separacao(self):
        treino = {tuple(palavras(texto)) for _, texto in self.treino}
        teste = {tuple(palavras(texto)) for _, texto in carregar("teste.csv")}
        self.assertTrue(teste)
        self.assertFalse(treino & teste, "Frase repetida entre treino e teste")
