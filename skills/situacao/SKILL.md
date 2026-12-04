---
name: situacao
description: Diz onde cada loja está na trilha do Ecomm Global - Rota Euro, o que falta, o que espera o usuário e quais são os próximos passos, e encaminha o passo escolhido ao módulo certo ou ao modo guiado. Não altera a loja. Use para "onde estou", "o que faço agora", "o que falta nesta loja", "situação das lojas".
allowed-tools: Bash(node *)
---

# Situação

Lê, situa e encaminha. Não faz o trabalho dos módulos e não altera loja, tema nem contas de anúncio.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/coleta.mjs"
```

Com `--loja <subpasta>` para uma loja só. A coleta já traz Ficha, etapa atual, pendências, estado do git e do registro: **não abra o `loja.md` nem o `historico.md` inteiros**. Para a evidência de uma etapa e o caminho manual dela:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/trilha.mjs" etapa <n>
```

Sem loja nenhuma, a linha `CANDIDATOS` da coleta é a situação: é a etapa 0, que anda antes de existir loja. Diga quantos produtos foram analisados e qual foi escolhido. Com produto escolhido, o próximo passo é a Ficha (`ficha-da-loja`), que parte do país e do tipo de loja gravados em `candidatos.md`. Sem escolhido, é escolher: as folhas estão em `candidatos/`. Sem nada analisado, há dois caminhos e ele escolhe: começar a loja agora ("Monte a minha loja.", que começa pela Ficha na mesma conversa) ou escolher antes o primeiro produto (etapa 0, pelo módulo Minerador ou pelo modo guiado).

Com uma loja só na pasta, é dela que se fala. Com várias e sem o usuário dizer qual, mostre a visão geral e pergunte.

## O que grava

- `painel.html` da loja, quando a coleta diz que ele está mais antigo que o `loja.md`.
- A linha no registro de uso.

Não grava no `loja.md` nem no histórico: quem grava é a skill que executa o passo.

## O que fica com o usuário

Escolher o passo. O sim dado aqui escolhe o passo; não aprova mudança na loja.

## Como trabalha

### 1. Situar

A etapa atual é a que a coleta mostra. Confira com a evidência da trilha ("Pronta quando"): se a tabela diz pronta e a evidência não aparece, ou o contrário, diga isso em "Não conferi" e pergunte. Lojas não andam em linha reta: mostre a etapa atual e, à parte, as pontas soltas de etapas anteriores.

Nada de número, data ou situação que não esteja num arquivo.

### 2. O quadro

Sempre neste formato, curto:

```
<Loja> · <tipo de loja> · <país> · <ainda não criada, com senha ou aberta>
Etapa <n>: <nome> (<o que falta para fechá-la, em uma linha>)

Próximos passos
1. <o quê> · módulo: <nome> · por que agora: <motivo> · depende de você: <o que ele precisa dar ou aprovar>
(no máximo três)

Espera você
- <decisão ou ação em aberto>

Alertas
- <Ficha mínima incompleta, instalação com passo que falhou, pasta sem cópia de segurança no GitHub, mudanças ainda não guardadas (guarde você mesmo com `github.mjs guardar` e não leve isso ao usuário), estado defasado, pendências concluídas esperando faxina, ritmo atrasado>

Não conferi
- <o que ficou sem evidência>
```

Ordem dos próximos passos: primeiro o que impede a loja de vender ou a põe em risco (pagamento, frete, texto legal, medição da compra); depois o que o ritmo pede; depois o resto das pendências, na ordem em que estão. Seção sem item não aparece.

**Visão geral** (várias lojas): uma tabela, uma linha por loja (loja, etapa, próximo passo, espera você, alertas), e abaixo só os alertas da pasta inteira. Ofereça abrir a situação de uma.

### 3. Encaminhar

Pergunte qual passo ele quer. Depois do sim:

1. Veja se a skill do passo está na lista de skills desta conversa (o nome vem com o módulo na frente, como `loja:montar-loja`).
2. Se está, chame-a nesta conversa e passe o que já leu: a loja, o endereço .myshopify.com da Ficha e a pendência por extenso. Daí em diante valem as aprovações daquela skill.
3. Se não está, use a skill `modo-guiado`: o caminho manual da etapa, um passo por vez. Não faça por conta própria o trabalho de um módulo que não está instalado.
4. Se o passo é do próprio Guia (instalação, Ficha, faxina, painel, atualização), chame a skill do Guia.

Um passo por vez. Ao voltar, ofereça atualizar o quadro.

### 4. Fechar

Se o painel está antigo:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/painel.mjs" --loja <subpasta>
```

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill situacao --loja <subpasta ou -> --pedido "<o que ele pediu>" --fez "quadro da etapa <n>; encaminhado para <skill>" --sim "<passo escolhido, ou ->" --erro "<mensagem exata, ou ->" --proximo "<próximo passo>"
```

Se nada foi encaminhado, o campo `--fez` leva só o quadro (`quadro da pasta: nenhuma loja`, `quadro da etapa 2`), sem o trecho "encaminhado para".

## Modos

| O usuário diz | Modo | Alcance |
|---|---|---|
| "onde estou", "o que falta nesta loja", "o que faço agora" | Situação | uma loja |
| "situação das lojas", "todas as lojas" | Visão geral | todas |

O que está atrasado e o que vence na semana é da skill `ritmo`. A faxina do `loja.md` é da skill `organizar`.

## O que não faz

- Não altera loja, tema, campanhas nem orçamento, e não publica nada.
- Não usa o navegador nem a Shopify: não confere a loja ao vivo.
- Não roda skills em cadeia sem o usuário no meio.
- Não cria um segundo arquivo de situação: o `loja.md` continua sendo a única fonte.
- Não trata a falta de padrões e países como erro: é o normal de quem não tem módulo.

## Próximo passo

O passo que o usuário escolheu, pela skill do módulo ou pelo `modo-guiado`. Assunto novo, conversa nova: diga a ele que pode abrir outra conversa para o passo seguinte.

## Erros já corrigidos

Nenhum registrado nesta versão.
