# Vale a pena remover palavras comuns?

**Hipótese.** Remover palavras como “meu”, “o” e “de” pode ajudar o classificador a dar mais peso ao assunto do chamado.

**Experimento.** Mantive os mesmos 24 exemplos de treino e 12 de teste. Treinei uma vez com o filtro padrão e uma segunda vez com todas as palavras.

| Versão | Palavras distintas no treino | Acertos | Pedidos de revisão |
| --- | ---: | ---: | ---: |
| Com filtro | 56 | 10 de 12 | 1 |
| Sem filtro | 74 | 11 de 12 | 0 |

Sem o filtro, o modelo acertou “Preciso alterar o endereço”. Em compensação, passou a encaminhar “Meu usuário sumiu” para entrega. A única palavra dessa frase que aparece no treino é “meu”. O modelo ganhou um acerto, mas também substituiu uma revisão humana por um encaminhamento incorreto.

**Decisão.** Manter o filtro na primeira versão. Antes de trocar, vale medir em mais exemplos quantos erros de encaminhamento a equipe aceita por revisão poupada. Como esses 12 casos já orientaram a análise, a próxima comparação precisa de novas frases para medir se a melhora se repete.

## Reproduzir na raiz do projeto

```bash
python3 - <<'PY'
from projetos.triagem.__main__ import Classificador, carregar, avaliar
from projetos.triagem.modelo import IGNORAR

for modo in ("com filtro", "sem filtro"):
    if modo == "sem filtro":
        IGNORAR.clear()  # Altera o filtro só neste processo.
    modelo = Classificador(carregar("treino.csv"))
    print(modo, len(modelo.vocabulario))
    avaliar(modelo, carregar("teste.csv"))
PY
```

## Exercício

Antes de executar, tente prever o destino de “Meu aplicativo travou” com e sem filtro. Depois, confira quais palavras existem no vocabulário. Em qual versão você confiaria para encaminhar a mensagem sem supervisão?
