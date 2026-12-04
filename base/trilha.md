# Trilha da loja

As etapas de uma loja, da escolha do produto à operação. Para cada uma: o que mostra que está pronta, o módulo que executa e o caminho manual para quem não tem o módulo.

O Guia situa a loja pela tabela "Trilha" do `loja.md` e confere com a evidência descrita aqui. Lojas reais não andam em linha reta: mostre a etapa atual e, à parte, as pontas soltas de etapas anteriores.

## Etapas

| # | Etapa | Módulo | Skill | Pronta quando |
|---|---|---|---|---|
| 0 | Tipo de loja e primeiro produto | Minerador | analisar-produto | A Ficha traz tipo de loja e largura, e há ao menos um produto escolhido no `candidatos.md` da loja (ou no da pasta das lojas, antes de ela existir) ou cadastrado |
| 1 | Fundação | Guia | instalar | A pasta das lojas tem `_sistema/`, o arquivo de regras e o git; `_sistema/registro/instalacao.md` não tem passo com "falhou" |
| 2 | Ficha da loja | Guia | ficha-da-loja | A Ficha mínima está preenchida: endereço .myshopify.com, tipo de loja, largura, público, país, idioma, frete, prazo, devolução e cupom |
| 3 | Loja montada | Loja | montar-loja | O `loja.md` cita o tema ao vivo e o de prévia e o mercado do país com opção de frete; identidade, coleções, home, página de produto, rodapé e páginas legais do país estão feitos |
| 4 | Produtos | Produtos | cadastrar-produto | Há ao menos um produto ativo, com fotos, na seção Produtos |
| 5 | Prova social e ofertas | Produtos | ofertas | Cada item da lista da etapa está feito ou decidido com o usuário |
| 6 | Lançamento | Loja | lancar-loja | Há relatório de conferência com veredito para abrir, pedido de teste concluído, e o estado diz que a loja está aberta |
| 7 | Fornecedor | Operação | cotacao-e-envios | O estado cita como os pedidos chegam ao fornecedor; depois da primeira venda, há cotação dos produtos vendidos (`dados/fornecedor/custos.md`) e o custo real está na ficha de oferta |
| 8 | Medição | Tráfego | rastreamento | O estado cita a compra de teste chegando nas plataformas de anúncio e qual reforço de rastreamento foi escolhido |
| 9 | Primeira campanha | Criativos e Tráfego | criativos, plano-de-campanha | Há um plano de campanha aprovado, os criativos dela e a campanha criada |
| 10 | Operação | Tráfego e Operação | revisao-da-semana, plano-do-mes, atender-clientes | Existe o resumo da semana anterior, o plano do mês corrente está aprovado e o atendimento está configurado (`atendimento/regras.md` com as decisões do usuário e os modelos de resposta) |

Como ler:

- **Etapa atual**: a primeira que não está pronta nem pulada, a partir da 1.
- A etapa 0 não trava as seguintes: quem já tem loja ou produto pula. Ela é a única que anda antes de existir loja: nesse caso a evidência é o `candidatos.md` da pasta das lojas, e a Ficha parte do país e do tipo de loja gravados nele.
- As etapas 5 e 7 não travam as seguintes. A 6 trava a 9: não se anuncia loja com senha. A 8 vem antes da 9.
- Sem evidência, a resposta é "não conferi", seguida de uma pergunta ao usuário. Não conclua que algo foi feito porque etapas seguintes existem.
- Abrir empresa não é etapa desta trilha. Pergunte só se já está resolvido.

## Caminho manual de cada etapa

Para quem não tem o módulo da etapa. No modo guiado, quem executa é o usuário; o Guia mostra um passo por vez, confere o resultado e ajuda quando ele trava. Tudo o que é publicar, ativar, pagar ou enviar continua sendo do usuário.

### Etapa 0: Tipo de loja e primeiro produto

1. Escolher o tipo de loja: uma das sete famílias (Moda, Casa, Beleza e bem-estar, Pets, Crianças, Presentes e datas, Variada) e a largura (nichada, uma categoria só; ou big nicho, a família inteira). Gravar na Ficha.
2. Escolher o país de venda.
3. Procurar ofertas na Biblioteca de Anúncios da Meta, filtrando pelo país: são produtos que outras lojas já anunciam.
4. Para cada produto que interessar, abrir a página da loja que anuncia e anotar em `candidatos.md`: produto, link, país, tipo de loja e data.
5. Conferir se o mesmo item aparece em mais de uma loja: é sinal de que os fornecedores o têm.
6. Escolher o primeiro produto e marcar a decisão em `candidatos.md`.

Com o módulo Minerador, os passos 3 a 5 saem do site: o usuário copia o bloco dos produtos pelo botão "Analisar com o Claude", cola na conversa e recebe uma folha de análise por produto. A escolha continua sendo dele.

O preço de partida é o da loja de onde o produto veio. Custo, antes da primeira venda, é estimativa e fica marcado como estimativa.

### Etapa 1: Fundação

É feita pelo Guia (skill instalar), que todo mundo tem. O que ela deixa pronto: as ferramentas conferidas, a pasta das lojas com `_sistema/` e as regras, o git e, com o sim do usuário, a cópia privada da pasta no GitHub.

Contas desta etapa: Claude e GitHub. A conta da Shopify é criada quando a loja for montada (etapa 3).

### Etapa 2: Ficha da loja

É feita pelo Guia (skill ficha-da-loja). Os valores vêm do usuário: nenhum é sugerido como se fosse fato. Quem pede para montar, começar ou iniciar a loja sem ter a Ficha passa por ela na mesma conversa, e a etapa 3 segue logo depois.

### Etapa 3: Loja montada

1. Criar a loja na Shopify e anotar o endereço .myshopify.com na Ficha.
2. Criar o mercado do país de venda, com a moeda e o idioma certos, **e a opção de frete desse mercado**. Mercado sem opção de frete faz os produtos aparecerem como esgotados. Desativar os mercados onde não se vende, em vez de apagar.
3. Deixar só o aviso de cookies da Shopify; desligar o do tema.
4. Trabalhar sempre numa cópia não publicada do tema. O tema ao vivo só muda quando o usuário publica.
5. Identidade: nome que caiba no tipo de loja inteiro (nunca num produto só), logotipo de letras, paleta e par de letras. Gravar na Ficha.
6. Coleções e menus conforme o tipo de loja. Coleção vazia não pode mostrar produto de demonstração.
7. Home, página de produto e rodapé. Frete, prazo, devolução e cupom iguais aos da Ficha em todos os lugares.
8. Páginas legais do país de venda. O texto sai de um gerador de textos legais ou de advogado do país; dados de empresa nunca são inventados.
9. Pagamentos: ativar, abrir o checkout e conferir quais meios aparecem. No tema, só os ícones desses meios.

### Etapa 4: Produtos

1. Cadastrar cada produto como rascunho.
2. Reescrever título e descrição com palavras próprias, mantendo todas as informações do produto. Nunca copiar o texto da página de origem.
3. Imagens da origem só entram quando não têm marca de terceiros (logotipo, marca d'água, nome de outra loja, embalagem com marca).
4. Variantes completas; cada cor com a foto dela ligada à variante.
5. Tabela de medidas quando o produto tem tamanho.
6. Dados que só o fornecedor confirma (material, composição, medidas) ficam marcados "a confirmar com o fornecedor".
7. Alegação de saúde ou de resultado garantido não entra.

### Etapa 5: Prova social e ofertas

Um item por vez; cada um termina feito ou decidido com o usuário.

1. Desconto por quantidade no produto, com os percentuais que o usuário definir: em Descontos, um desconto automático por degrau, do tipo valor de desconto em produtos, restrito ao produto e com quantidade mínima de itens. Restrito ao produto, ele conta só as peças dele; para todos os produtos, contaria o carrinho inteiro.
2. Kits com produtos que se completam, só se o desconto do kit existir de verdade.
3. Fotos do produto em uso. Foto gerada nunca é apresentada como foto de cliente; o título da seção é neutro.
4. Avaliações só de clientes reais. Loja nova fica sem avaliações até tê-las.
5. Vídeos do produto.
6. Perfil da loja no Instagram.

O cupom de boas-vindas não acumula com o desconto por quantidade: os textos da loja dizem isso.

### Etapa 6: Lançamento

Conferir antes de abrir:

1. Pagamentos ativos e frete do mercado funcionando no checkout.
2. Frete, prazo e devolução iguais na Ficha, nas páginas de produto e nas políticas.
3. Todos os links do menu e do rodapé funcionando.
4. Nenhum texto de demonstração do tema, nenhum produto de exemplo, nenhum texto em outro idioma.
5. E-mail da loja, nesta ordem: caixa de e-mail no domínio; registros de DNS, com o domínio ligado à loja e ao checkout; remetente da Shopify no endereço do domínio, autenticado. Ajuste final, que pode ficar para depois e não trava o lançamento: a caixa recebida e respondida pelo Gmail que o usuário lê todo dia, e o teste de ida e volta, com o e-mail pessoal dele como comprador.
6. Domínio próprio no checkout.
7. Um pedido de teste concluído até o pagamento, com a confirmação chegando do endereço do domínio.
8. As pendências que o país de venda acrescenta.

Tirar a senha da loja é do usuário.

### Etapa 7: Fornecedor

1. Ligar a loja ao fornecedor: instalar o aplicativo dele na Shopify, se houver, e guardar por onde se fala com ele. Instalar é do usuário.
2. Antes da primeira venda, nada de cotação: os dados do produto vêm das páginas que vendem o mesmo item e ficam marcados "a confirmar com o fornecedor". Essa lista não é pendência.
3. Na primeira venda de um produto, pedir a cotação dele: o link de referência, as variantes vendidas, a quantidade e o país; o custo por variante com o envio incluído e a moeda; o prazo real de entrega; o que ele faz em caso de defeito e extravio; e os dados do produto que ficaram a confirmar.
4. Quando a resposta chega, gravar o custo real, trocar a estimativa por ele na ficha de oferta do produto e refazer a conta do produto. Se a cotação veio em outra moeda, a conversão é a do meio com que o usuário paga.
5. Custo que não fecha com o preço, ou prazo maior que o da Ficha: decidir antes de pagar o pedido. A Ficha e os textos da loja só mudam por decisão do usuário.
6. Depois de cada venda, o fornecedor é avisado pelo canal dele; o pedido cotado é pago pelo usuário, na plataforma do fornecedor. Pagar é sempre do usuário. Se o aplicativo do fornecedor não associa os produtos sozinho, associar variante por variante, conferindo cor e tamanho.
7. Acompanhar: pedido pago sem envio, envio sem código de rastreio e pedido fora do prazo da Ficha viram pergunta ao fornecedor.

Com o módulo Operação, a skill `cotacao-e-envios` lê os pedidos, monta a ficha de cotação, redige a mensagem para o usuário enviar, grava o custo real e refaz a conta. Enviar a mensagem e pagar continuam sendo do usuário.

### Etapa 8: Medição

Rastreamento é o que faz a plataforma de anúncio saber qual anúncio gerou qual venda.

1. Escolher, antes de tudo, o gerenciador de negócios da Meta que vai rodar os anúncios: o da empresa, com os dados dela. Trocar depois dá trabalho.
2. Ter as contas da loja e anotar o id de cada uma. Na Meta: uma conta de anúncio e um pixel por loja, a página criada pelo gerenciador, o Instagram da loja. No Google: uma conta do Google Ads por loja, o Google Analytics ligado a ela com três públicos de visita (a loja em 30 dias, a loja no prazo máximo, a página do produto em 30 dias) e o canal do YouTube da loja para os vídeos verticais. Criar conta e pôr forma de pagamento é do usuário.
3. Instalar os canais de venda da Meta e do Google na Shopify, ligados a essas contas, com o compartilhamento de dados no máximo.
4. Se a loja usa o Merchant Center, deixar o frete e o prazo de entrega iguais aos da Ficha.
5. Usar UTMs em todo anúncio (`_sistema/base/anuncios.md`, quando a base reservada existe).
6. Fazer uma compra de teste e conferir que ela aparece em cada plataforma. Se a loja oferece Shop Pay, fazer uma também por ele: o checkout dele abre em outro endereço e a compra pode não chegar ao pixel.
7. Decidir o reforço: um rastreamento próprio, ou um serviço pago, ou ficar só na base. Gravar a escolha na Ficha.

Com o módulo Tráfego, a skill `rastreamento` anota as contas, conduz a instalação dos dois aplicativos, guarda a conferência item por item, lê a origem dos pedidos e prepara o reforço escolhido: os arquivos do rastreamento próprio (que pede o DNS do domínio no Cloudflare) ou o passo a passo de um serviço pago. Instalar aplicativo, aceitar termos, fazer o pedido de teste e publicar continuam sendo do usuário.

### Etapa 9: Primeira campanha

1. Conferir que a loja está pronta para anunciar: oferta com kit ou desconto por quantidade, vídeos do produto, tabela de medidas, fotos padronizadas, produtos relacionados, página boa no celular, compra de teste chegando nas plataformas.
2. Fazer a conta do produto: preço, custo, e quanto se pode gastar para vender uma unidade. O custo e as taxas são informados pelo usuário.
3. Olhar os anúncios de quem vende o mesmo produto, para inspirar e nunca copiar.
4. Produzir os criativos.
5. Montar a campanha, com nomes e UTMs, e criar pausada. A primeira é no Google; a Meta entra quando a oferta fecha sete dias no lucro.
6. Ativar é do usuário, e o orçamento é ele quem define.

Com o módulo Criativos, a skill `criativos` pesquisa os anúncios de quem vende o mesmo produto, monta a matriz de peças, produz e monta os formatos e escreve os textos. Com o módulo Tráfego, a skill `plano-de-campanha` confere se a loja está pronta, faz a conta do teste, escreve o plano com o endereço de cada anúncio, cria a campanha pausada com o sim do usuário e lê de volta o que ficou na conta. Ativar, pausar e mudar orçamento continuam sendo do usuário.

### Etapa 10: Operação

1. Toda semana: ler gasto e vendas de cada campanha em 3, 7, 14 e 30 dias, comparar o custo por pedido com o que o produto aguenta pagar e decidir o que cortar, manter e aumentar. As mudanças nas campanhas são do usuário.
2. Todo mês: rever metas, produtos em foco e o plano do mês seguinte. A meta sai da conta do produto; a verba é do usuário.
3. Todo dia com loja aberta: responder clientes e acompanhar envios.

Com o módulo Tráfego, a skill `revisao-da-semana` lê as contas de anúncio e os pedidos da loja, calcula e entrega as sugestões pelas regras do método; a skill `plano-do-mes` junta produtos, testes, revisões e candidatos e propõe a meta e o que testar. Nenhuma das duas muda campanha: sugerem, e o usuário decide.

O atendimento, sem o módulo:

1. Decidir uma vez as regras da loja: até que valor se reembolsa sem pensar duas vezes quando há problema, o que se oferece primeiro (reembolso ou reenvio), se há cupom de compensação.
2. Escrever, no idioma da loja, um modelo de resposta para cada situação comum: onde está o pedido, atraso, desistência, cancelamento, defeito ou item errado, troca, endereço, cupom, pagamento, pergunta antes da compra. Só com os valores da Ficha e das páginas publicadas.
3. Ler a caixa do e-mail de atendimento todo dia, **inclusive a pasta Spam**. Responder sempre pelo endereço do domínio da loja.
4. Em cada mensagem: achar o pedido no admin, ver envio e rastreio, e responder pelo modelo. Prazo vencido se diz com clareza; data nova não se inventa.
5. Fala em banco, estorno ou advogado: responder no mesmo dia e resolver. Contestação se evita.
6. Depois de cancelar um pedido ou aceitar uma desistência, mandar uma mensagem curta confirmando, além do e-mail automático da Shopify.
7. Anotar cada caso com o número do pedido e o que foi feito, sem dados da pessoa, para ver o que se repete.

Com o módulo Operação, a skill `atender-clientes` monta as regras e os modelos, lê a caixa pelo conector do Gmail, consulta o pedido e deixa cada resposta como rascunho. Enviar, reembolsar e cancelar continuam sendo do usuário.

## Ritmo

O que se repete depois que a loja abre. O Guia só aponta; quem faz é o módulo da linha, ou o usuário pelo caminho manual.

| Quando | O quê | Em dia quando | Módulo |
|---|---|---|---|
| toda semana, com campanha no ar | revisão dos anúncios | existe o resumo da semana anterior | Tráfego |
| todo mês, com campanha no ar | plano do mês | o plano do mês corrente está aprovado | Tráfego |
| loja aberta | atendimento | nenhum caso aberto há dias no registro de atendimento (`atendimento/registro.md`) | Operação |
| depois da primeira venda | envios e cotação | nenhum pedido pago sem envio há dias; produto vendido tem cotação (`dados/fornecedor/custos.md`) | Operação |
| sempre | cópia no GitHub | nada importante sem commit; o computador em dia com o GitHub | Guia |
| sempre | arquivo de estado | o "Estado atual" não é mais antigo que a última linha do histórico; a tabela de pendências não tem item feito | Guia (organizar) |
| sempre | produto atualizado | a base desta pasta está na versão do Guia instalado | Guia (atualizar) |

Loja sem campanha não tem atraso de ritmo de anúncio: não acuse revisão faltando numa loja que ainda não anuncia.
