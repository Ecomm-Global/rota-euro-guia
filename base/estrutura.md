# Estrutura da pasta das lojas

Onde cada coisa fica, quem grava e em que formato. Os scripts do Guia leem estes formatos ao pé da letra: nomes de seção, nomes de coluna e valores de situação não mudam.

## 1. A pasta das lojas

Uma pasta só, escolhida pelo usuário na instalação. A conversa abre sempre nela.

```
<pasta das lojas>/
├── CLAUDE.md                     do usuário: regras da operação dele (opcional; o produto não mexe)
├── .claude/rules/rota-euro.md    regras do produto (gravado pela instalação, regravado na atualização)
├── .gitignore                    mídia, segredos e arquivos gerados ficam fora do git
├── candidatos.md                 produtos analisados antes de existir loja (etapa 0)
├── candidatos/                   a folha de análise de cada produto, o bloco como chegou e a página com as folhas
├── _sistema/                     do produto; ninguém edita
│   ├── base/                     regras.md, estrutura.md, trilha.md; padroes/, paises/ e aplicativos.md só com módulo
│   ├── registro/instalacao.md    o que a instalação fez, passo a passo
│   ├── registro/uso.md           uma linha por skill terminada
│   ├── versao-guia.txt        versão do Guia que gravou a base
│   └── versao-base.txt           versão da base reservada, quando existe
└── <loja>/                       uma subpasta por loja
```

O nome da subpasta da loja é curto, em minúsculas, com letras, números e hífen (exemplo: `casa-norte`). Ele não precisa ser o nome da loja; o nome fica na Ficha.

## 2. A pasta de uma loja

```
<loja>/
├── loja.md               arquivo de estado: Ficha, estado atual, trilha, pendências (modelo na seção 3)
├── historico.md          uma linha datada por etapa concluída, a mais recente embaixo
├── painel.html           página que o usuário abre; gerada pelo Guia a partir do loja.md
├── candidatos.md         produtos analisados para esta loja (etapa 0), no formato da seção 5
├── candidatos/           a folha de análise de cada produto e a página com as folhas
├── produtos/<handle>/    uma pasta por produto; oferta.md é a ficha de oferta
├── marketing/            estrategia.md (plano do mês), campanhas.md e campanhas/ (um plano por teste), resumos/ (uma revisão por semana)
├── atendimento/          regras, modelos de resposta e registro de casos (sem dados pessoais)
├── criativos/            pesquisa/<handle>.md (anúncios de quem vende o produto) e uma pasta por conjunto de peças
├── rastreamento/         só com o rastreamento próprio: o programa, o banco, o pixel e o passo a passo
├── dados/                dados brutos: loja/, produtos/, lancamento/, fornecedor/, rastreamento/, painel/
├── assets/               medidas, referências do fornecedor, imagens (mídia fora do git)
└── tema/                 cópia do repositório do tema (fora do git da pasta das lojas)
```

| O quê | Quem cria | Quando |
|---|---|---|
| `loja.md`, `historico.md`, `painel.html` | Guia | Ao criar a Ficha da loja |
| `produtos/` | Módulo Produtos | No primeiro cadastro |
| `tema/`, `dados/tema.json`, `dados/loja/`, `dados/lancamento/` | Módulo Loja | Na montagem e na conferência de lançamento |
| `atendimento/`, `dados/fornecedor/` | Módulo Operação | Ao configurar atendimento ou fornecedor |
| `criativos/` | Módulo Criativos | Na primeira campanha |
| `marketing/`, `dados/painel/` | Módulo Tráfego | No primeiro plano |
| `dados/rastreamento/`, `rastreamento/` | Módulo Tráfego | Ao ligar a medição; `rastreamento/` só se o usuário escolhe o rastreamento próprio |

Um conjunto de peças e o plano da campanha que o usa levam o mesmo nome, o código do teste (`<produto>-<canal>-<AAAAMMDD>`): `criativos/<código>/` traz `briefing.md`, `matriz.md`, `textos.md`, `rascunhos/`, `finais/` e `LEIAME.md`; o plano fica em `marketing/campanhas/<código>.md`. Nomes, UTMs e formatos estão em `_sistema/base/anuncios.md`.

Cada módulo cria o mínimo que falta quando é usado sozinho e traz o modelo dos arquivos dele. Sem o módulo, a pasta não existe e isso é normal.

Fora do git, sempre: imagens, vídeos, áudio, arquivos compactados, `.env`, `tema/`, `painel.html` e a pasta `_sistema/` inteira (a base é regravada pelo produto e o registro não sai do computador).

## 3. `loja.md`

Lido no início de toda conversa pelo script do Guia: só o presente, curto. O que é datado vai para `historico.md`. As seções têm estes nomes, nesta ordem. Campo sem valor fica com `(a preencher)`; nunca com um valor inventado.

```markdown
# <nome da loja, ou um nome provisório>

## Ficha

| Campo | Valor |
|---|---|
| Endereço .myshopify.com | (a preencher) |
| Nome da loja | (a preencher) |
| Domínio | (a preencher) |
| E-mail de atendimento | (a preencher) |
| Tipo de loja | (a preencher) |
| Largura | (a preencher) |
| Público | (a preencher) |
| País de venda | (a preencher) |
| Idioma | (a preencher) |
| Moeda | (a preencher) |
| Frete | (a preencher) |
| Prazo de entrega | (a preencher) |
| Devolução | (a preencher) |
| Cupom de boas-vindas | (a preencher) |
| Cupom soma com desconto por quantidade | não |
| Meios de pagamento | (a preencher) |
| Conta Google da loja | (a preencher) |
| Limite de reembolso do atendimento | (a preencher) |
| Dados da empresa | (a preencher) |
| Tom dos textos | (a preencher) |
| Identidade visual | (a preencher) |
| Custo das imagens geradas | mostrar duas opções: a econômica e a mais adequada |
| Rastreamento | (a preencher) |
| Onde fica o DNS | (a preencher) |

## Estado atual

Atualizado em AAAA-MM-DD.

- Loja: ainda não criada
- Pagamentos ativos: (a preencher)
- Mercados: (a preencher)
- Próximo passo: <uma frase>

## Trilha

| Etapa | Nome | Situação | Desde |
|---|---|---|---|
| 0 | Tipo de loja e primeiro produto | não começou | |
| 1 | Fundação | pronta | AAAA-MM-DD |
| 2 | Ficha da loja | em andamento | AAAA-MM-DD |
| 3 | Loja montada | não começou | |
| 4 | Produtos | não começou | |
| 5 | Prova social e ofertas | não começou | |
| 6 | Lançamento | não começou | |
| 7 | Fornecedor | não começou | |
| 8 | Medição | não começou | |
| 9 | Primeira campanha | não começou | |
| 10 | Operação | não começou | |

## Pendências

| Item | Etapa | Situação | Espera quem |
|---|---|---|---|
| <o que falta, em uma frase> | 2 | a fazer | usuário |

## Produtos

| Nome | Handle | Preço | Coleção | Fornecedor |
|---|---|---|---|---|

## Tema

(a preencher pelo módulo Loja: repositório, tema ao vivo, tema de prévia, link de prévia)

## Marketing e anúncios

(a preencher: gerenciador de negócios, conta de anúncio, pixel, Google Ads, Merchant Center)

## Ferramentas e acessos

(o que já está autorizado e por qual comando)

## Logins e contas

(qual login usar em cada serviço; nunca a senha)
```

### Valores fixos

| Onde | Valores aceitos |
|---|---|
| Ficha, "Tipo de loja" | Moda, Casa, Beleza e bem-estar, Pets, Crianças, Presentes e datas, Variada |
| Ficha, "Largura" | nichada (uma categoria só), big nicho (a família inteira); na família Variada, fica "não se aplica" |
| Ficha, "Custo das imagens geradas" | mostrar duas opções: a econômica e a mais adequada (padrão); sempre a econômica; sempre a de mais qualidade |
| Estado atual, "Loja" | ainda não criada, com senha, aberta |
| Trilha, "Situação" | não começou, em andamento, pronta, pulada |
| Pendências, "Situação" | a fazer, feito, decidido |
| Pendências, "Espera quem" | usuário, agente |

### Como ler

- **Ficha mínima**, a que destrava o trabalho na loja: endereço .myshopify.com, tipo de loja, largura, público, país de venda, idioma, frete, prazo de entrega, devolução e cupom de boas-vindas. Nome da loja e e-mail de atendimento podem vir depois; até lá, nenhum texto que dependa deles.
- **Etapa atual**: a primeira da Trilha que não está pronta nem pulada, a partir da etapa 1. A etapa 0 não trava as seguintes.
- **Pendências** ficam em ordem de prioridade. Item "feito" ou "decidido" sai da tabela na faxina (skill organizar) e vai inteiro para o `historico.md`.
- O valor dos campos de frete, prazo, devolução e cupom vale para a loja inteira e para as políticas. Frete, prazo e devolução nascem com o padrão do produto; o cupom nasce proposto em 10%, com o código escrito pelo agente no idioma da loja.

## 4. `historico.md`

```markdown
# Histórico: <loja>

- AAAA-MM-DD: <skill ou etapa>: <o que foi feito, ids criados, onde ficou gravado>. Próximo: <se houver>.
```

Mais recente embaixo. Nada é apagado daqui.

## 5. `candidatos.md`

Existe em dois lugares, com o mesmo formato: na raiz da pasta das lojas, para os produtos analisados antes de existir loja, e dentro da pasta de uma loja, para os analisados para ela. É a evidência da etapa 0.

```markdown
# Candidatos

Produtos analisados antes de existir loja.

- País de venda pretendido: <país, ou "ainda não sei">
- Tipo de loja pretendido: <uma das sete famílias, ou "ainda não sei">

| Produto | Link | País | Tipo de loja | Analisado em | Folha | Decisão |
|---|---|---|---|---|---|---|
| <nome> | <página na loja que anuncia> | <onde os anúncios foram vistos> | <família do produto> | AAAA-MM-DD | candidatos/<arquivo>.md | em análise |
```

- As duas linhas "pretendido" só existem no arquivo da raiz: são o que o usuário respondeu antes de ter loja. A Ficha da loja parte delas, e o usuário confirma.
- **Decisão**: `em análise`, `escolhido em AAAA-MM-DD: <motivo>` ou `descartado em AAAA-MM-DD: <motivo>`. Quem decide é o usuário.
- Quem lê: o Guia (tipo de loja e país para a Ficha, candidatos e escolha na situação e no painel), o módulo Produtos (a página da loja que anuncia como referência do cadastro, o preço e o custo estimado), a Operação (a cotação troca o custo estimado na ficha de oferta; a folha não é reescrita), os Criativos (a loja e os anúncios do bloco como ponto de partida) e o Tráfego (preço e custo para a conta do produto).
- **Folha**: o arquivo da análise do produto, em `candidatos/`. No caminho manual, sem o módulo Minerador, a coluna fica com `-`.
- `candidatos/painel.html` é a página com as folhas, gerada pelo módulo Minerador; fica fora do git.
- Quando a loja nasce depois da escolha, o escolhido é levado para o `candidatos.md` da loja e a linha da raiz ganha "(levado para a loja <subpasta>)".

## 6. Registro

Fica em `_sistema/registro/` e só sai do computador se o usuário mandar. Sem segredos e sem dados de clientes da loja. As skills gravam pelo script do Guia, que tira do texto o que parecer token ou e-mail.

`instalacao.md`: uma linha por passo da instalação.

```markdown
| Quando | Passo | Resultado | Detalhe |
|---|---|---|---|
| AAAA-MM-DD HH:MM | <passo> | ok, falhou, adiado ou pulado | <a mensagem de erro exata, quando falhou> |
```

`uso.md`: uma linha por skill terminada.

```markdown
| Quando | Skill | Loja | Pedido | O que fez | Sim do usuário | Erro | Próximo passo |
|---|---|---|---|---|---|---|---|
```

Como gravar uma linha de uso, de qualquer skill (o início da conversa informa a pasta do Guia):

```
node "<pasta do Guia>/scripts/registro.mjs" uso --skill <nome> --loja <subpasta ou -> --pedido "<o que foi pedido>" --fez "<o que foi feito>" --sim "<onde pediu o sim, ou ->" --erro "<mensagem exata, ou ->" --proximo "<próximo passo>"
```

## 7. Fornecedor e atendimento

Arquivos do módulo Operação. Sem ele as pastas não existem, e isso é normal. Em nenhum deles entra nome, e-mail, telefone ou endereço de quem comprou, nem o contato pessoal de alguém do fornecedor.

`dados/fornecedor/`:

| Arquivo | O que guarda |
|---|---|
| `condicoes.md` | Quem é o fornecedor, por onde se fala com ele, em que idioma, depois de quantos dias úteis um pedido pago sem envio vira pergunta, e o que ele informou (prazo real, defeito e extravio, como se paga) |
| `ficha-cotacao.md` | Uma parte por produto: link de referência, variantes, preço e o que o cadastro deixou "a confirmar com o fornecedor" |
| `cotacoes/<data>-<handle>.md` | Cada pedido de cotação: o que foi vendido, as perguntas, a mensagem que o usuário enviou e a resposta |
| `custos.md` | Só números de cotação, uma linha por produto e variante; a linha mais recente é a que vale |

```markdown
| Produto | Variante | Custo | Como veio na cotação | Envio ao país incluído | Prazo informado | Data da cotação | Fonte |
|---|---|---|---|---|---|---|---|
```

O custo real entra também na ficha de oferta do produto (`produtos/<handle>/oferta.md`): a seção "Conta do produto" é refeita sem a marca de estimativa, e o que o fornecedor respondeu sai de "A confirmar com o fornecedor" e entra em "Confirmado pelo fornecedor". A folha de análise do produto não é reescrita.

`atendimento/`:

| Arquivo | O que guarda |
|---|---|
| `regras.md` | O que a Ficha diz, as quatro decisões do usuário (limite de reembolso sem perguntar, o que oferecer primeiro, cupom de compensação, alerta de contestações), o que a loja publica, e por onde as mensagens são lidas |
| `respostas.md` | Um modelo de resposta por situação, no idioma da loja |
| `registro.md` | Uma linha por caso tratado |

```markdown
| Data | Pedido | Situação | Produto | O que foi feito | Aberto |
|---|---|---|---|---|---|
```

## 8. Medição e anúncios

Arquivos do módulo Tráfego. Sem ele as pastas não existem, e isso é normal. Em nenhum deles entra senha, token, chave de acesso nem dado de quem comprou.

| Arquivo | O que guarda |
|---|---|
| `dados/rastreamento/contas.md` | As contas que os anúncios pedem e o id de cada uma. A mesma tabela vai para a seção "Marketing e anúncios" do `loja.md`: é por ela que se confere, antes de agir, que a conta aberta é a da loja |
| `dados/rastreamento/conferencia.md` | A lista da base da medição, item por item: situação, como foi visto e a data. Um item só é "ok" quando foi visto na tela |
| `rastreamento/` | Só com o rastreamento próprio: o programa, o banco, a configuração, o código do pixel e o passo a passo, com os nomes da loja |
| `marketing/campanhas/<código>.md` | O plano de um teste: a conta, as campanhas, os anúncios, o endereço final de cada um com as UTMs, a configuração e o registro (aprovado, criada pausada, lida de volta, ativada). O `.json` ao lado é o mesmo plano para a leitura de volta |
| `marketing/campanhas.md` | A lista dos testes e a situação de cada um |
| `dados/painel/anuncios-<data>.json` | O que foi lido nas contas de anúncio para uma revisão |
| `dados/painel/pedidos.json` | Os pedidos da loja resumidos por dia, produto e campanha de origem |
| `marketing/resumos/<data>.md` | A revisão da semana. Arquivo com `-exemplo` no nome é ensaio com dados inventados e não conta como revisão |
| `marketing/estrategia.md` | O plano do mês: proposta e, depois, a aprovação do usuário com a data |

A campanha de um anúncio é reconhecida nos pedidos pelo código que vai em `utm_campaign`, escrito no plano. Mudar o nome da campanha na conta não quebra a leitura; mudar o endereço final do anúncio, sim.
