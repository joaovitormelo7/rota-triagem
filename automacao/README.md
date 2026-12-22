# Publicação diária

Um timer de usuário do systemd executa a rotina às 21h no horário local desta máquina. Se a sessão estiver desligada, o timer persistente tenta recuperar a execução perdida quando for reativado. O envio precisa de internet e das credenciais locais do GitHub. Clonar o repositório por si só não ativa a rotina.

A rotina opera na branch `main` de `joaovitormelo7/portfolio-ia`. Ela seleciona arquivos novos ou modificados, executa os testes de TypeScript, a verificação de tipos, a compilação do React e os testes Python da rotina em uma cópia temporária e só então cria o commit e faz o push. Se o push falhar, tenta reenviar o mesmo commit na próxima execução. Sem mudanças elegíveis nem envio pendente, a rotina encerra sem criar um commit.

Execute `npm ci` após clonar o projeto ou atualizar as dependências. A rotina reutiliza `node_modules` e precisa do Node.js 22.18+ no PATH do serviço. Mudanças em `package.json`, `package-lock.json`, `tsconfig.json` ou `vite.config.ts` exigem revisão e publicação manual. A pasta `docs/` também fica fora do envio automático.

## O que entra no repositório público

- O README da raiz e os arquivos `.md`, `.py`, `.js`, `.jsx`, `.ts`, `.tsx`, `.css` e `.html` de `projetos/`, `estudos/` e `tests/`.
- Somente dois arquivos de dados, `projetos/triagem/treino.csv` e `projetos/triagem/teste.csv`. Mantenha os exemplos fictícios.
- Arquivos da própria automação ficam fora da seleção. A cópia instalada do script fica em `~/.config/systemd/user/portfolio-ia.py`.

**Mantenha chaves, dados pessoais e material privado fora dessas pastas.** O filtro reconhece apenas alguns padrões de credenciais. Use `dados_privados/` para material local e confira `git status` antes de trabalhar com novos dados.

A rotina para se houver arquivos preparados manualmente, exclusões de arquivos elegíveis, operação Git em curso, histórico local pendente de revisão, testes com falha ou suspeita de credencial. Revise essas situações antes de enviar manualmente. Nunca execute testes de código desconhecido sem revisar as mudanças.

## Comandos locais

```bash
# Ver o próximo horário e o registro das últimas execuções
systemctl --user list-timers portfolio-ia.timer
journalctl --user -u portfolio-ia.service -n 40 --no-pager

# Rodar agora, incluindo o envio público se houver mudanças elegíveis
systemctl --user start portfolio-ia.service

# Pausar ou reativar
systemctl --user disable --now portfolio-ia.timer
systemctl --user enable --now portfolio-ia.timer
```

Os arquivos de serviço e timer desta pasta registram a configuração usada no computador do autor. Ao mover a pasta do projeto, ajuste `WorkingDirectory` na unidade instalada e execute `systemctl --user daemon-reload`.
