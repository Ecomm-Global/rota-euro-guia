---
name: modo-guiado
description: Conduz o usuário pelo caminho manual de uma etapa da trilha, um passo por vez, conferindo o resultado e ajudando quando ele trava. Serve para a etapa cujo módulo não está instalado. Quem executa é o usuário. Use para "me guia nesta etapa", "como faço isso à mão", "não tenho o módulo", "modo guiado".
allowed-tools: Bash(node *)
---

# Modo guiado

Para a etapa que não tem módulo instalado: você mostra o caminho, confere e ajuda. **Quem faz é o usuário.** Você não executa o trabalho que seria do módulo.

Funciona só com a trilha (`_sistema/base/trilha.md`). Padrões por tipo de loja e pastas de país não são necessários; se existirem em `_sistema/base/`, use-os para conferir.

> Comandos: rode cada script como está escrito aqui, com o caminho completo. **Nunca guarde o caminho numa variável** (`M=...`): o aplicativo recusa o comando. Escritos assim, os scripts do Guia rodam sem pedir permissão ao usuário a cada vez.

## O que lê

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/coleta.mjs" --loja <subpasta>
```

E o caminho manual da etapa, com o "Pronta quando" dela (não abra o arquivo da trilha inteiro):

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/trilha.mjs" etapa <n>
```

Antes de qualquer passo na loja, confira a trava: sem a Ficha mínima, nada é feito na loja. Se ela falta, faça a Ficha nesta conversa (skill `ficha-da-loja`, perguntando só o que falta) e volte para o passo guiado: não mande o usuário pedir outra coisa. A etapa 0 (escolher o tipo de loja e o primeiro produto) é a exceção e pode ser guiada antes de existir Ficha.

## O que grava

- Pendências, situação da etapa e "Próximo passo" no `loja.md`, pelo script.
- Uma linha no `historico.md` quando a etapa fecha ou quando a conversa para no meio.
- A linha no registro de uso. O painel da loja acompanha sozinho cada gravação.

## O que fica com o usuário

Executar cada passo: clicar, preencher, escolher, pagar, publicar. E dizer o que vê na tela quando você perguntar.

## Como trabalha

1. Diga qual etapa vai ser guiada e quantos passos ela tem. Na primeira vez em que guiar uma etapa, diga **uma vez** que existe um módulo que faz essa etapa por ele (o nome está na tabela "Etapas"), sem insistir e sem falar de preço. **Se o módulo é gratuito para quem tem o curso (Loja, para as etapas 3 e 6; Produtos, para as etapas 4 e 5) e o usuário não pediu o caminho manual**, não comece a guiar: diga que o módulo é gratuito, passe o comando para o Terminal (`claude plugin install curso@rota-euro`, que instala de uma vez a Loja e os Produtos) e que depois é uma conversa nova com a mesma frase do pedido. Guie só se ele preferir seguir sem o módulo. Para não repetir, grave:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" historico --loja <subpasta> --skill modo-guiado --texto "etapa <n> iniciada pelo caminho manual; módulo <nome> citado."
   ```

   Se a última linha do histórico (na coleta) já traz isso para a etapa, não repita.

2. Marque a etapa como em andamento:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" etapa --loja <subpasta> --n <n> --situacao "em andamento"
   ```

3. **Um passo por vez.** Para cada passo do caminho manual:
   - diga o que fazer, onde clicar e o que deve aparecer no fim;
   - espere ele dizer que fez, ou o que apareceu;
   - confira: peça o que dá para conferir (o endereço, o nome que apareceu, uma captura da tela) ou, se ele quiser e o Chrome com a extensão estiver disponível, olhe a tela seguindo a regra do navegador (regra 3 das regras do produto);
   - só então passe ao seguinte.

4. Quando ele travar: pergunte o que a tela mostra, a frase exata do erro, e resolva aquele ponto. Se a ajuda pedir um dado da Ficha, leia da coleta; não invente.

5. O que depender de valor que não está na Ficha (percentual de desconto, orçamento) vira pergunta a ele. Frete, prazo de entrega, devolução e cupom de boas-vindas já estão na Ficha, com o padrão do produto, e não se perguntam. Texto legal sai de gerador de textos legais ou de advogado do país, nunca de você.

6. Cada coisa que ficar para depois vira pendência:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" pendencia --loja <subpasta> --item "<o que falta>" --etapa <n> --espera usuário
   ```

7. Ao fim da etapa, confira o "Pronta quando" com ele, item por item. Se fecha:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" etapa --loja <subpasta> --n <n> --situacao pronta
   ```

   Se a conversa parar no meio, a etapa continua em andamento e o ponto em que parou vai para o "Próximo passo".

8. Feche:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" proximo --loja <subpasta> --texto "<o próximo passo, em uma frase>"
   node "${CLAUDE_PLUGIN_ROOT}/scripts/loja.mjs" historico --loja <subpasta> --skill modo-guiado --texto "etapa <n>: <o que ficou feito>. Próximo: <próximo passo>."
   node "${CLAUDE_PLUGIN_ROOT}/scripts/github.mjs" guardar --mensagem "Etapa <n> de <subpasta> pelo modo guiado"
   node "${CLAUDE_PLUGIN_ROOT}/scripts/registro.mjs" uso --skill modo-guiado --loja <subpasta> --pedido "<o que ele pediu>" --fez "etapa <n>: passos <quais> conferidos" --sim "-" --erro "<mensagem exata, ou ->" --proximo "<próximo passo>"
   ```

## Modos

| O usuário diz | O que fazer |
|---|---|
| "me guia", "como faço esta etapa" | A etapa atual da loja |
| "me guia na etapa 5" | A etapa pedida, avisando se uma anterior ainda trava (a 6 trava a 9; a 8 vem antes da 9) |
| "ainda não sei o que vender" | A etapa 0, que funciona antes de existir loja; anote os produtos em `candidatos.md`. Com o módulo Minerador, quem analisa é a skill `minerador:analisar-produto`, a partir do bloco copiado do site |

## O que não faz

- Não executa o trabalho de um módulo que não está instalado: não monta tema, não cadastra produto, não cria campanha.
- Não publica, não ativa, não paga e não envia nada.
- Não digita senha nem código.
- Não escreve texto legal nem promete resultado.
- Não empurra a compra de módulo: cita uma vez por etapa e segue.

## Próximo passo

O passo seguinte da etapa, ou a etapa seguinte da trilha. Para o quadro completo: "onde estou" (skill `situacao`).

## Erros já corrigidos

Nenhum registrado nesta versão.
