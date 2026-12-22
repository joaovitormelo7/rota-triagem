# Rota

Para quem vai um chamado como “meu cartão foi cobrado duas vezes”?

O Rota lê a mensagem e sugere uma equipe de suporte. Você vê quais palavras o modelo reconheceu e pode confirmar ou corrigir a sugestão. Se faltar informação ou houver empate, a decisão fica com você.

![Triagem de uma cobrança duplicada no Rota](docs/triagem.png)

## Como rodar

Você precisa do Node.js 22.18 ou superior. Rode os dois comandos na pasta do projeto.

```bash
npm ci
npm run dev
```

Abra o endereço que aparecer no terminal e escolha o exemplo **Ambíguo**. Na aba **Avaliação**, desative o filtro de palavras comuns e veja o que muda em “Meu usuário sumiu”.

## Por dentro do projeto

A interface usa React e a API roda em Node.js. O [classificador Naive Bayes](projetos/triagem/api/modelo.ts) foi escrito em TypeScript e treinado com 24 mensagens fictícias. Nos 12 casos de teste, ele acertou 10 e pediu revisão em 2. [Veja o experimento](estudos/01-palavras-comuns.md).

O texto do chamado não é salvo. Por padrão, as revisões ficam em memória. Para mantê-las entre sessões, defina `ROTA_DATABASE_URL` com a conexão do PostgreSQL antes de iniciar.

Use `npm run check` para testar e compilar o projeto ou `npm run avaliar` para comparar os resultados no terminal.
