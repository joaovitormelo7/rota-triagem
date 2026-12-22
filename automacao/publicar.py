"""Publicação diária do portfólio. Execute na raiz do repositório."""
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

DESTINO = "https://github.com/joaovitormelo7/portfolio-ia.git"
EXTENSOES = {".md", ".py", ".js", ".jsx", ".ts", ".tsx", ".css", ".html"}
DADOS = {"projetos/triagem/treino.csv", "projetos/triagem/teste.csv"}
SIGILO = re.compile(
    r"-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_\w{20,}|github_pat_\w{20,}|"
    r"sk-[\w-]{18,}|AKIA[A-Z0-9]{16}|"
    r"""(?i:(?:api[_-]?key|password|token|senha|secret)['"]?\s*[:=]\s*['"]?[^\s'"]{5,})"""
)


def git(*args, env=None):
    return subprocess.check_output(["git", *args], env=env).decode().rstrip("\n")


def permitido(nome):
    caminho = Path(nome)
    if any(p.startswith(".") or p in {"dados_privados", "node_modules", "venv", "dist", "build"}
           for p in caminho.parts):
        return False
    return (nome == "README.md" or nome in DADOS or
            (caminho.parts[0] in {"projetos", "tests", "estudos"}
             and caminho.suffix in EXTENSOES))


def verificar_arquivo(caminho):
    if caminho.is_symlink() or not caminho.is_file() or caminho.stat().st_size > 512_000:
        raise SystemExit(f"Revise tipo ou tamanho de {caminho}.")
    conteudo = caminho.read_text(encoding="utf-8")
    if "\0" in conteudo or SIGILO.search(conteudo):
        raise SystemExit(f"Possível credencial ou conteúdo binário em {caminho}.")


def verificar_estado():
    if git("branch", "--show-current") != "main":
        raise SystemExit("A publicação automática usa apenas main.")
    if git("remote", "get-url", "--push", "--all", "origin") != DESTINO:
        raise SystemExit("Destino inesperado. Confira origin.")
    if git("diff", "--cached", "--name-only"):
        raise SystemExit("Há arquivos preparados manualmente. Índice preservado.")
    for estado in ("MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-merge",
                   "rebase-apply", "BISECT_START", "sequencer", "index.lock"):
        if Path(git("rev-parse", "--git-path", estado)).exists():
            raise SystemExit("Há uma operação Git em andamento.")
    return git("rev-parse", "HEAD")


def testar(copia):
    # Use as dependências instaladas localmente, sem baixar pacotes a cada publicação.
    for arquivo in ("package.json", "package-lock.json", "tsconfig.json", "vite.config.ts"):
        if Path(arquivo).read_bytes() != (copia / arquivo).read_bytes():
            raise SystemExit("Revise e publique manualmente as mudanças de configuração.")
    dependencias = Path.cwd() / "node_modules"
    if not dependencias.is_dir():
        raise SystemExit("Execute npm ci na raiz do projeto antes da publicação.")
    (copia / "node_modules").symlink_to(dependencias, target_is_directory=True)
    subprocess.run(["node", "--run", "check"], cwd=copia, check=True)
    comando = """import unittest
suite = unittest.defaultTestLoader.discover('tests')
if not suite.countTestCases():
    raise SystemExit('Nenhum teste encontrado.')
raise SystemExit(not unittest.TextTestRunner().run(suite).wasSuccessful())
"""
    subprocess.run([sys.executable, "-B", "-c", comando], cwd=copia, check=True)


def publicar():
    inicio = verificar_estado()
    pendente = Path(git("rev-parse", "--git-path", "portfolio-pendente"))
    remoto = git("rev-parse", "origin/main")
    if inicio != remoto:
        if not pendente.exists() or pendente.read_text() != inicio:
            raise SystemExit("Histórico local diferente de origin/main. Revise antes de enviar.")
        git("push", "origin", f"{inicio}:refs/heads/main")
        pendente.unlink()

    alterados = git("ls-files", "-z", "--modified", "--others", "--exclude-standard")
    nomes = sorted({n for n in alterados.split("\0") if n and permitido(n)})
    if not nomes:
        print("Sem alterações elegíveis para publicar.")
        return

    # Teste uma cópia exata dos arquivos candidatos sem mexer no índice do usuário.
    with tempfile.TemporaryDirectory() as pasta:
        copia = Path(pasta) / "codigo"
        copia.mkdir()
        ambiente = dict(os.environ, GIT_INDEX_FILE=str(Path(pasta) / "index"))
        git("read-tree", inicio, env=ambiente)
        for nome in nomes:
            verificar_arquivo(Path(nome))
        git("--literal-pathspecs", "add", "--", *nomes, env=ambiente)
        arvore = git("write-tree", env=ambiente)
        if arvore == git("rev-parse", "HEAD^{tree}"):
            return
        git("checkout-index", "--all", f"--prefix={copia}/", env=ambiente)
        for nome in nomes:
            verificar_arquivo(copia / nome)
        testar(copia)
        if verificar_estado() != inicio:
            raise SystemExit("O histórico mudou durante os testes.")
        git("--literal-pathspecs", "add", "--", *nomes)
        if git("write-tree") != arvore:
            raise SystemExit("Os arquivos mudaram durante os testes. Revise o índice.")
        resumo = ", ".join(nomes[:3]) + (" e outros" if len(nomes) > 3 else "")
        print(git("commit", "-m", f"Atualiza {resumo}"))
        commit = git("rev-parse", "HEAD")
        pendente.write_text(commit)
        git("push", "origin", f"{commit}:refs/heads/main")
        pendente.unlink()


if __name__ == "__main__":
    publicar()
