import tempfile
import unittest
from pathlib import Path

from automacao.publicar import permitido, verificar_arquivo


class TestPublicacao(unittest.TestCase):
    def test_escopo(self):
        for nome in ["README.md", "estudos/aula.md", "projetos/app/main.py",
                     "projetos/triagem/treino.csv", "tests/test_app.py"]:
            self.assertTrue(permitido(nome))
        for nome in [".env", "projetos/.env.py", "pessoal.md", "projetos/base.csv",
                     "projetos/dados_privados/info.md", "automacao/publicar.py",
                     "projetos/triagem/web/dist/assets/main.js", "package.json"]:
            self.assertFalse(permitido(nome))

    def test_rejeita_credencial(self):
        with tempfile.TemporaryDirectory() as pasta:
            arquivo = Path(pasta) / "exemplo.py"
            arquivo.write_text("api_key = " + repr("x" * 30))
            with self.assertRaises(SystemExit):
                verificar_arquivo(arquivo)

    def test_rejeita_link(self):
        with tempfile.TemporaryDirectory() as pasta:
            link = Path(pasta) / "link.md"
            link.symlink_to(__file__)
            with self.assertRaises(SystemExit):
                verificar_arquivo(link)
