# Rota · Triagem de chamados com IA

**React · TypeScript · Node.js · API REST · PostgreSQL**

O Rota sugere uma equipe para cada chamado de suporte em português. Quem atende pode conferir os pesos do modelo, identificar as palavras reconhecidas e corrigir a sugestão antes de registrar a revisão. Todo o processamento acontece localmente.

![Tela do Rota com um exemplo de cobrança duplicada e a sugestão de encaminhar para Pagamento](docs/triagem.png)

## Rodar o projeto

Com Node.js 22.18 ou superior e npm, execute na raiz do repositório:

```bash
npm ci
npm run dev
```

Abra o endereço local exibido pelo Vite. A interface e a API usam a mesma porta. A demonstração funciona em memória, sem banco externo nem chave de IA. Use apenas mensagens fictícias.

1. Na aba **Triagem**, escolha **Ambíguo**. As equipes Acesso e Entrega empatam e o chamado segue para revisão humana.
2. Escolha **Entrega** e salve. O sistema registra a previsão e a categoria escolhida, sem armazenar a mensagem.
3. Na aba **Avaliação**, alterne o filtro de palavras comuns e veja o que muda em cada caso de teste.

## Como funciona

| Camada | Implementação |
| --- | --- |
| [Interface em React](projetos/triagem/web/main.tsx) | Formulário responsivo, estados de carregamento e erro, gráfico de pesos e comparação de previsões. |
| [API REST em Node.js](projetos/triagem/api/rotas.ts) | Recebe JSON, valida a mensagem e calcula a sugestão no servidor. Integração local via [Vite](vite.config.ts). |
| [Modelo em TypeScript](projetos/triagem/api/modelo.ts) | Naive Bayes multinomial com suavização de Laplace, soma de logaritmos e normalização dos pesos. |
| [Revisões em PostgreSQL](projetos/triagem/api/feedback.ts) | Consultas parametrizadas, restrições de categoria e contagem de confirmações. As correções não retreinam o modelo automaticamente. |

### Exemplo de integração

Com o servidor na porta padrão, envie uma mensagem de até 500 caracteres.

```bash
curl http://127.0.0.1:5173/api/triagem \
  -H 'Content-Type: application/json' \
  -d '{"texto":"Não consigo recuperar a senha"}'
```

| Método e rota | Dados |
| --- | --- |
| `POST /api/triagem` | Recebe `texto` e retorna `destino`, `termos` e `ranking`. |
| `POST /api/feedback` | Recebe `texto` e `equipe` (acesso, pagamento ou entrega). Recalcula a previsão e registra a revisão. |
| `GET /api/feedback` | Retorna tipo de armazenamento, total de revisões e sugestões confirmadas. |
| `GET /api/avaliacao?filtro=0` | Exibe os casos sem filtro. Use `filtro=1` para remover palavras comuns. |

### Persistência opcional

Para manter as revisões entre execuções, defina a variável de ambiente `ROTA_DATABASE_URL` com a URL de conexão de um PostgreSQL de desenvolvimento antes de iniciar o servidor. A aplicação cria a tabela `rota_feedback` se necessário. O usuário do banco precisa de permissão para criá-la. Sem a variável, os contadores voltam a zero ao reiniciar.

## Avaliação do modelo

O [treino](projetos/triagem/treino.csv) usa 24 chamados fictícios. Os [12 casos de teste](projetos/triagem/teste.csv) têm quatro exemplos por categoria. Pedidos de revisão contam como casos sem acerto.

| Estratégia | Acertos | Revisões | Encaminhamentos incorretos |
| --- | ---: | ---: | ---: |
| Sempre sugerir Acesso | 4/12 | 0 | 8 |
| Naive Bayes com filtro | 10/12 | 2 | 0 |
| Naive Bayes sem filtro | 11/12 | 0 | 1 |

A versão com filtro envia “Meu usuário sumiu” para revisão. Sem o filtro, o modelo escolhe Entrega por causa de uma única palavra, “meu”. O resultado ilustra o custo de errar um encaminhamento. A amostra é pequena e fictícia, e os pesos exibidos não são estimativas calibradas de acerto.

[Ver análise dos erros e exercício de extensão](estudos/01-palavras-comuns.md)

## Testes e publicação

- `npm run avaliar` reproduz as duas versões no terminal.
- `npm run check` executa os testes do modelo, da API e do SQL com PGlite, verifica os tipos e compila a interface.
- `npm run preview` serve a compilação com a API local. Hospedar somente a pasta `dist` deixa as rotas da API indisponíveis.

A [automação local](automacao/README.md) usa Python para coordenar o Git e as verificações diárias. A aplicação e o modelo são escritos em TypeScript.

## Próximos experimentos

- **React e PostgreSQL** — montar uma matriz de confusão a partir das revisões e identificar os pares de equipes mais confundidos.
- **Java e Spring Boot** — consumir a API de triagem em um serviço de ordens de manutenção e medir a quantidade de encaminhamentos que exigem correção.
- **Mendix** — integrar a rota de classificação a um microflow e abrir uma tarefa de revisão quando as equipes empatarem.
