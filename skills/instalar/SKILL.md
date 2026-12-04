---
name: instalar
description: Prepara a pasta das lojas do Ecomm Global - Rota Euro neste computador. Confere as ferramentas (Node, Git, GitHub), grava a base e as regras do produto, inicia o git e, com o sim do usuário, cria a cópia privada no GitHub. Use para "instale o Guia", "prepare a minha pasta de lojas", "continue a instalação", "a instalação parou".
allowed-tools: Bash(node *)
---

# Instalar

Deixa a pasta atual pronta para ser a **pasta das lojas** do usuário. É a etapa 1 da trilha (Fundação). Pode ser rodada de novo a qualquer momento: ela retoma de onde parou e não apaga nada.

Fale com o usuário em português simples. Ele pode nunca ter usado um terminal: diga o que vai acontecer antes de cada pedido de permissão que o aplicativo mostrar.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

- A pasta atual (onde a conversa foi aberta) e as ferramentas do computador, pelo script de conferência.
- `_sistema/registro/instalacao.md`, se já existe, para saber onde uma instalação anterior parou.

## O que grava

- `_sistema/base/` (base do produto), `.claude/rules/rota-euro.md` (regras), `_sistema/registro/` (registro), `.gitignore`, `candidatos.md`.
- O git da pasta, com o primeiro commit.
- Com o sim do usuário: um repositório **privado** na conta dele do GitHub, com a cópia da pasta.

## O que fica com o usuário

- Escolher a pasta e confirmar que é ela.
- Instalar o Git e o Node, se faltarem (o manual de instalação mostra como), e fazer o login no GitHub. Você nunca digita senha nem código.
- Dizer sim, ou não, para a cópia no GitHub.

## Como trabalha

### 1. Conferir as ferramentas

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/conferir.mjs"
```

Mostre o resultado em uma lista curta. Para o que não estiver "OK":

| Situação | O que fazer |
|---|---|
| Git: falta | Sem o git a pasta não tem histórico nem cópia. Indique o passo "Git" do manual "Instalar no Mac" e pergunte se ele quer instalar agora ou seguir sem (o passo fica adiado) |
| GitHub (gh): falta | Ofereça instalar: explique que o programa vem do endereço oficial do GitHub, vai para a pasta pessoal dele (`~/.local/bin`), não pede a senha do computador, e que o arquivo é conferido antes de instalar. Depois do sim, rode o comando abaixo da tabela (o aplicativo pede a permissão dele). Se ele disser não, siga sem: a cópia no GitHub fica adiada |
| GitHub (gh): sem login | O login é dele. Peça para abrir o Terminal e rodar `gh auth login`, escolhendo GitHub.com, HTTPS, "Yes" e "Login with a web browser". Espere ele dizer que terminou e confira de novo. Pode seguir sem |
| Claude Code (comando claude): falta | Só é preciso para atualizar o produto. Indique o passo do manual e siga |
| Shopify CLI, Google Chrome: mais tarde | Não é desta etapa. Diga em uma linha quando será preciso e siga |

Para instalar o programa do GitHub, só depois do sim:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/ferramenta.mjs" gh
```

Repasse o resultado. Em seguida vem o login, que é dele (linha "sem login" da tabela).

Fora isso, não instale nada por conta própria, e nunca com comando que peça senha.

### 2. Confirmar a pasta

Diga o caminho da pasta atual e pergunte se é nela que as lojas vão ficar. Explique em duas frases: cada loja será uma subpasta daqui, e ele abrirá o Claude sempre nesta pasta.

Se a pasta atual for a pasta pessoal inteira, a pasta de uma loja ou uma subpasta de uma pasta das lojas, o script recusa e diz por quê: repasse a mensagem e pare.

### 3. Preparar a pasta

Depois do sim:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/instalar.mjs" .
```

Conte o resultado em poucas frases simples, sem enfeitar e sem repetir os termos técnicos de cada linha (eles ficam no registro): o que ficou pronto, o que ficou para depois e o que falhou. A linha dos padrões por tipo de loja e por país como "pulado" é normal para quem ainda não tem módulo e não é problema: diga só que eles chegam junto com o primeiro módulo. Se algo falhou, mostre a mensagem exata e diga o que fazer; a mensagem já ficou no registro.

### 4. Cópia privada no GitHub

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/github.mjs" situacao
```

- Com conta conectada e sem cópia: explique que a cópia é um repositório **privado** na conta dele, que guarda a pasta fora do computador, sem imagens, vídeos nem segredos. Pergunte só se pode criar; o nome não se pergunta: sem `--nome`, o script usa o nome da pasta (`--nome <nome>` só se ele pedir outro). Só depois do sim:

  ```
  node "${CLAUDE_PLUGIN_ROOT}/scripts/github.mjs" criar
  ```

- Sem `gh` ou sem login, ou se ele disser não: grave o passo como adiado e siga.

  ```
  node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" instalacao --passo "Cópia no GitHub" --resultado adiado --detalhe "<motivo em poucas palavras>"
  ```

### 5. Fechar

Diga, em poucas linhas: o que ficou pronto, o que ficou adiado e como retomar ("continue a instalação"). Lembre as duas regras da pasta: abrir o Claude sempre na pasta das lojas, nunca na subpasta de uma loja; e a pasta `_sistema/` é do produto e não se edita, porque a atualização grava por cima.

Grave a linha de uso:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill instalar --loja - --pedido "<o que ele pediu>" --fez "<o que ficou pronto e o que ficou adiado>" --sim "<onde ele disse sim: pasta, GitHub>" --erro "<mensagem exata, ou ->" --proximo "começar a primeira loja (Ficha e montagem)"
```

Então, se a pasta ainda não tem loja, siga direto para a primeira loja, nesta mesma conversa: diga em uma linha que o passo seguinte é a Ficha dela e faça a primeira pergunta da Ficha (skill `ficha-da-loja`), sem perguntar se ele quer começar agora. Com a Ficha mostrada, a conversa segue para a montagem. Se ele quiser parar, a frase para retomar é "Monte a minha loja.".

## Modos

| O usuário diz | O que fazer |
|---|---|
| "instale", "prepare a pasta" | O caminho inteiro, do passo 1 ao 5 |
| "continue a instalação", "a instalação parou" | `node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" ver instalacao`, diga onde parou e retome só o que falhou ou ficou adiado |
| "conecte o GitHub", "faça a cópia no GitHub" | Só o passo 4 |

## O que não faz

- Não digita senha, código nem dado de cartão, e não cria conta.
- Não instala programas com comando que peça a senha do computador. O único programa que instala é o do GitHub, com o sim do usuário, na pasta pessoal dele.
- Não cria repositório público, e não cria nenhum repositório sem o sim.
- Não mexe em nenhuma loja, e não cria a Ficha (isso é da skill `ficha-da-loja`).
- Não apaga nem move arquivos que já estavam na pasta.

## Próximo passo

Começar a primeira loja: "Monte a minha loja." (começa pela Ficha, na mesma conversa, e segue para a montagem). Quem ainda não escolheu o que vender pode começar pela etapa 0 da trilha.

## Erros já corrigidos

Nenhum registrado nesta versão.
