# Portfólio de inteligência artificial

Experimentos em português com uma pergunta por projeto, uma referência para comparação e uma análise dos erros.

## 01 · Para qual equipe vai este chamado?

Um classificador de texto encaminha mensagens para **acesso**, **pagamento** ou **entrega**. Quando nenhuma palavra útil aparece no vocabulário de treino, o chamado vai para **revisão humana**.

Rode na raiz do repositório com Python 3.10 ou superior. O projeto usa apenas a biblioteca padrão.

```bash
python3 -m projetos.triagem "Recebi uma cobrança duplicada"
# pagamento
python3 -m projetos.triagem "Não consigo recuperar minha senha"
# acesso
python3 -m projetos.triagem
python3 -m unittest discover -s tests -v
```

### Como o modelo aprende

O [Naive Bayes multinomial](projetos/triagem/modelo.py) conta as palavras de cada categoria nos [24 chamados fictícios de treino](projetos/triagem/treino.csv). Para cada mensagem nova, combina a frequência de cada classe com a probabilidade das palavras naquela classe. A suavização de Laplace evita zerar a pontuação quando um termo conhecido nunca apareceu em uma das classes.

### Primeira avaliação

Os [12 chamados de teste](projetos/triagem/teste.csv) são separados do treino. Cada categoria tem quatro exemplos. Uma resposta que pede revisão conta como erro na acurácia.

| Estratégia | Acertos | Acurácia |
| --- | ---: | ---: |
| Sempre escolher acesso, uma das classes empatadas no treino | 4 de 12 | 33,3% |
| Naive Bayes | 10 de 12 | 83,3% |

“Meu usuário sumiu” foi para revisão humana. Já “Preciso alterar o endereço” foi para acesso. No treino, “alterar” só aparece junto de “senha”. O modelo conta palavras isoladas e perde o contexto. A amostra é pequena e fictícia, então o resultado serve para estudar o algoritmo e não estima o desempenho em atendimento real.

[Experimento 01 · Vale a pena remover palavras comuns?](estudos/01-palavras-comuns.md) — comparação reproduzível entre duas versões do modelo.

**Próximo experimento** — comparar o modelo atual com uma versão que considera pares de palavras. Separar novas frases de validação para escolher a versão e reservar exemplos inéditos para a avaliação final.

## Ideias para os próximos projetos

| Projeto | O que praticar | Como demonstrar o resultado |
| --- | --- | --- |
| Labirinto interativo | Busca em largura e A* com distância de Manhattan | Mostrar os caminhos lado a lado e comparar quantos nós foram expandidos em 20 mapas iguais para os dois algoritmos. |
| Recomendador de jogos | Vetores de características e similaridade do cosseno | Criar uma tela em React com três sugestões e explicar quais atributos pesaram em cada escolha. |
| Busca em anotações | TF-IDF, embeddings e recuperação de informação | Fazer 20 perguntas e medir em quantas o trecho esperado aparece entre os três primeiros. |
| Assistente de estudos com fontes | Recuperação de trechos e geração de respostas (RAG) | Citar arquivo e trecho de apoio, incluindo perguntas que as notas não respondem. Medir respostas sem evidência. |

## Como registrar cada experimento

Em `estudos/`, anote a hipótese, a mudança, o resultado antes e depois e um erro que continua acontecendo. Inclua o comando para repetir a avaliação. Use apenas exemplos que possam ser publicados.

A [rotina de publicação](automacao/README.md) executa os testes antes de enviar alterações ao GitHub.
