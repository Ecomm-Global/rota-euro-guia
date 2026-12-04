---
name: atualizar
description: Atualiza o Ecomm Global - Rota Euro neste computador. Busca a versão nova do catálogo, do Guia e de cada módulo instalado, e grava de novo a base e as regras na pasta das lojas. Use para "atualize o Rota Euro", "atualize o Guia", "tem versão nova?", "atualize os módulos".
allowed-tools: Bash(node *)
---

# Atualizar

A atualização do produto é conduzida por aqui. Ela troca os arquivos do produto (os plugins e a pasta `_sistema/base/`); não toca nas lojas, na Ficha nem no histórico.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

A lista de plugins instalados e a versão gravada na pasta das lojas, pelo script.

## O que grava

- Os plugins do catálogo, na versão nova (quem grava é o Claude Code).
- `_sistema/base/` e `.claude/rules/rota-euro.md`, de novo, com a versão nova.
- Um commit só com o arquivo de regras, quando ele mudou e a pasta tem git. O commit fica neste computador; nada é enviado ao GitHub.
- Linhas no registro da instalação e a linha no registro de uso.

## O que fica com o usuário

Abrir uma conversa nova depois da atualização: a versão nova só vale nas conversas abertas depois dela.

## Como trabalha

1. Para só ver o que está instalado, sem mudar nada:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/atualizar.mjs" --so-ver
   ```

2. Diga em uma frase o que vai acontecer e rode:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/atualizar.mjs"
   ```

   Pode levar um ou dois minutos. Repasse o resultado linha a linha: a versão de antes e a de depois de cada plugin.

3. Se houve versão nova, diga para ele abrir uma conversa nova. Se nada mudou, diga que já estava na última versão.

4. Mensagens que podem aparecer, e o que cada uma quer dizer:

   | Mensagem | O que é | O que fazer |
   |---|---|---|
   | `Repository not found` ou `Failed to clone repository` num módulo | A conta do GitHub conectada neste computador não tem acesso ao repositório daquele módulo | Conferir se o convite do módulo foi aceito no GitHub e se a conta conectada (`gh auth status`) é a da compra. O Guia e os outros módulos seguem funcionando |
   | `Dependency "base@rota-euro" is not installed` | Falta aceitar o convite da base, que chega junto com os do curso (Base, Loja, Produtos e o pacote do curso) | Aceitar o convite da base no GitHub e pedir a atualização de novo |
   | "O comando claude não foi encontrado" | O Claude Code de linha de comando não está instalado | Passo do comando `claude` no manual "Instalar no Mac" |
   | Falha de rede | Sem internet ou GitHub fora do ar | Tentar de novo mais tarde; nada foi mudado |

   Mostre sempre a mensagem exata, como veio.

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill atualizar --loja - --pedido "<o que ele pediu>" --fez "<plugin: versão antes -> depois, para cada um>" --sim "-" --erro "<mensagem exata, ou ->" --proximo "abrir uma conversa nova"
```

## Modos

| O usuário diz | O que fazer |
|---|---|
| "atualize" | O caminho inteiro |
| "tem versão nova?", "que versão eu tenho?" | Só o passo 1 |

## O que não faz

- Não instala módulo novo nem desinstala nada.
- Não mexe em loja, Ficha, histórico nem registro.
- Não resolve acesso a repositório: convite e login são do usuário.

## Próximo passo

Abrir uma conversa nova. O resumo de início dela mostra a versão do Guia e se a base está em dia.

## Erros já corrigidos

Nenhum registrado nesta versão.
