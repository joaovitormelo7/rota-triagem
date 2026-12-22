# Vale a pena remover palavras comuns?

**Hipótese.** Remover palavras como “meu”, “o” e “de” pode ajudar o classificador a dar mais peso ao assunto do chamado.

**Experimento.** Mantive os mesmos 24 exemplos de treino e 12 de teste. Treinei uma vez com o filtro padrão e uma segunda vez com todas as palavras.

| Versão | Palavras distintas no treino | Acertos | Pedidos de revisão |
| --- | ---: | ---: | ---: |
| Com filtro | 56 | 10 de 12 | 2 |
| Sem filtro | 74 | 11 de 12 | 0 |

Com o filtro, “Preciso alterar o endereço” gerou um empate entre Acesso e Entrega. A aplicação envia empates para revisão humana.

Sem o filtro, o modelo acertou “Preciso alterar o endereço”. Em compensação, passou a encaminhar “Meu usuário sumiu” para entrega. A única palavra dessa frase que aparece no treino é “meu”. O modelo ganhou um acerto, mas também substituiu uma revisão humana por um encaminhamento incorreto.

**Decisão.** Manter o filtro na primeira versão. Antes de trocar, vale medir em mais exemplos quantos erros de encaminhamento a equipe aceita por revisão poupada. Como esses 12 casos já orientaram a análise, a próxima comparação precisa de novas frases para medir se a melhora se repete.

## Reproduzir na raiz do projeto

```bash
npm run avaliar
```

## Exercício

Antes de executar, tente prever o destino de “Meu aplicativo travou” com e sem filtro. Depois, confira quais palavras existem no vocabulário. Em qual versão você confiaria para encaminhar a mensagem sem supervisão?
