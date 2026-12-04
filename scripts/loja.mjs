// Guia: cria e atualiza o arquivo de estado de uma loja (loja.md) no formato de _sistema/base/estrutura.md.
// Rodar na pasta das lojas, ou passar --pasta <pasta-das-lojas>.
// Uso:
//   node loja.mjs criar     --loja <subpasta> [--nome "Nome provisório"]
//   node loja.mjs ficha     --loja <subpasta> --campo "País de venda" --valor "Alemanha" [--campo ... --valor ...]
//   node loja.mjs etapa     --loja <subpasta> --n 3 --situacao "em andamento"
//   node loja.mjs pendencia --loja <subpasta> --item "..." --etapa 2 --espera usuário|agente [--situacao "a fazer"|feito|decidido]
//                           --item pode se repetir: a mesma situação, etapa e espera valem para todos
//   node loja.mjs proximo   --loja <subpasta> --texto "..."
//   node loja.mjs estado    --loja <subpasta> --campo "Loja" --valor "com senha"
//   node loja.mjs secao     --loja <subpasta> --titulo "Tema" --linha "- linha 1" --linha "- linha 2" | --arquivo <texto.md>
//                           troca o corpo de uma seção livre: Tema, Marketing e anúncios, Ferramentas e acessos, Logins e contas
//   node loja.mjs produto   --loja <subpasta> --nome "..." --handle <handle> [--preco "..."] [--colecao "..."] [--fornecedor "..."]
//                           acrescenta ou atualiza uma linha da seção Produtos (a chave é o handle); --tirar remove a linha
//   node loja.mjs historico --loja <subpasta> --skill <nome> --texto "..."
//   node loja.mjs faxina    --loja <subpasta> [--simular]     move para o histórico as pendências feitas ou decididas
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { coletarLoja } from "./coleta.mjs";
import { paginaPainel } from "./painel.mjs";
import {
  ESPERA, quemEspera, FAMILIAS, FICHA_CAMPOS, FICHA_MINIMA, FICHA_PADRAO, SITUACOES_ETAPA, SITUACOES_PENDENCIA, VAZIO,
  etapasDaTrilha, gravar, hoje, ler, lerLoja, linhaTabela, sair, secao, situarPasta, tabela, trocarSecao,
} from "./lib/comum.mjs";

// Argumentos: aqui --campo e --valor podem se repetir, então a leitura é própria.
const bruto = process.argv.slice(2);
const modo = bruto[0];
// Sem modo, ou com --help: mostra o uso (o cabeçalho deste arquivo) e sai, para ninguém precisar ler o código.
if (!modo || ["--help", "-h", "ajuda"].includes(modo)) {
  const linhas = readFileSync(new URL(import.meta.url), "utf8").split("\n");
  console.log(linhas.slice(0, linhas.findIndex((l) => !l.startsWith("//"))).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
  process.exit(0);
}
const pares = [];
const linhasDadas = []; // --linha pode se repetir (modo secao)
const itensDados = []; // --item pode se repetir (modo pendencia)
const unico = {};
for (let i = 1; i < bruto.length; i++) {
  if (!bruto[i].startsWith("--")) continue;
  const nome = bruto[i].slice(2);
  const valor = bruto[i + 1] !== undefined && !bruto[i + 1].startsWith("--") ? bruto[++i] : "";
  if (nome === "campo") pares.push({ campo: valor, valor: "" });
  else if (nome === "valor" && pares.length) pares[pares.length - 1].valor = valor;
  else if (nome === "linha") linhasDadas.push(valor);
  else if (nome === "item") itensDados.push(valor.trim());
  else unico[nome] = valor;
}

const onde = situarPasta(resolve(unico.pasta || process.cwd()));
if (!onde.pastaLojas) sair("Esta pasta não é uma pasta das lojas preparada (falta _sistema/). Rode a instalação do Guia primeiro.");
const pastaLojas = onde.pastaLojas;
const slug = unico.loja || "";
if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(slug)) sair("Falta --loja, ou o nome da subpasta não serve: use minúsculas, números e hífen (exemplo: casa-norte).");
const pastaLoja = join(pastaLojas, slug);
const arquivo = join(pastaLoja, "loja.md");

function modelo(nome) {
  const etapas = etapasDaTrilha();
  // A etapa 1 (Fundação) só nasce pronta se a pasta das lojas tem as regras e o git.
  const fundacaoPronta = existsSync(join(pastaLojas, ".claude", "rules", "rota-euro.md")) && existsSync(join(pastaLojas, ".git"));
  const d = hoje();
  const trilha = etapas.map((e) => {
    if (e.n === 1) return linhaTabela([e.n, e.nome, fundacaoPronta ? "pronta" : "em andamento", d]);
    if (e.n === 2) return linhaTabela([e.n, e.nome, "em andamento", d]);
    return linhaTabela([e.n, e.nome, "não começou", ""]);
  });
  return [
    `# ${nome}`, "",
    "## Ficha", "", "| Campo | Valor |", "|---|---|",
    ...FICHA_CAMPOS.map((c) => linhaTabela([c, FICHA_PADRAO[c] || VAZIO])), "",
    "## Estado atual", "", `Atualizado em ${d}.`, "",
    "- Loja: ainda não criada", `- Pagamentos ativos: ${VAZIO}`, `- Mercados: ${VAZIO}`, "- Próximo passo: completar a Ficha da loja", "",
    "## Trilha", "", "| Etapa | Nome | Situação | Desde |", "|---|---|---|---|", ...trilha, "",
    "## Pendências", "", "| Item | Etapa | Situação | Espera quem |", "|---|---|---|---|",
    linhaTabela(["Completar a Ficha mínima da loja", 2, "a fazer", "usuário"]), "",
    "## Produtos", "", "| Nome | Handle | Preço | Coleção | Fornecedor |", "|---|---|---|---|---|", "",
    "## Tema", "", "(a preencher pelo módulo Loja: repositório, tema ao vivo, tema de prévia, link de prévia)", "",
    "## Marketing e anúncios", "", "(a preencher: gerenciador de negócios, conta de anúncio, pixel, Google Ads, Merchant Center)", "",
    "## Ferramentas e acessos", "", "(o que já está autorizado e por qual comando)", "",
    "## Logins e contas", "", "(qual login usar em cada serviço; nunca a senha)", "",
  ].join("\n");
}

function exigirLoja() {
  if (!existsSync(arquivo)) sair(`Não há loja.md em ${pastaLoja}. Crie a loja primeiro (criar --loja ${slug}).`);
  return ler(arquivo);
}

function gravarTabela(texto, titulo, cabecalho, linhas, rodape = "") {
  const corpo = [linhaTabela(cabecalho), linhaTabela(cabecalho.map(() => "---")), ...linhas.map(linhaTabela)].join("\n") + (rodape ? "\n\n" + rodape : "");
  return trocarSecao(texto, titulo, corpo);
}

function definirEtapa(texto, n, situacao) {
  const linhas = tabela(secao(texto, "Trilha")).map((l) => {
    if (parseInt(l["Etapa"], 10) !== n) return [l["Etapa"], l["Nome"], l["Situação"], l["Desde"]];
    const mudou = (l["Situação"] || "").toLowerCase() !== situacao;
    return [l["Etapa"], l["Nome"], situacao, mudou ? (situacao === "não começou" ? "" : hoje()) : l["Desde"]];
  });
  return gravarTabela(texto, "Trilha", ["Etapa", "Nome", "Situação", "Desde"], linhas);
}

function definirEstado(texto, rotulo, valor) {
  let corpo = secao(texto, "Estado atual");
  const linha = `- ${rotulo}: ${valor}`;
  const re = new RegExp(`^- ${rotulo}:.*$`, "mi");
  corpo = re.test(corpo) ? corpo.replace(re, linha) : corpo.replace(/\s*$/, "\n" + linha);
  corpo = /Atualizado em \d{4}-\d{2}-\d{2}\./.test(corpo) ? corpo.replace(/Atualizado em \d{4}-\d{2}-\d{2}\./, `Atualizado em ${hoje()}.`) : `Atualizado em ${hoje()}.\n\n` + corpo.trim();
  return trocarSecao(texto, "Estado atual", corpo.trim());
}

function historico(skill, texto) {
  const h = join(pastaLoja, "historico.md");
  if (!existsSync(h)) gravar(h, `# Histórico: ${slug}\n\n`);
  appendFileSync(h, `- ${hoje()}: ${skill}: ${String(texto).replace(/\r?\n+/g, " ").trim()}\n`);
}

if (modo === "criar") {
  if (existsSync(arquivo)) sair(`Já existe loja.md em ${pastaLoja}. Nada foi mudado.`, 0);
  mkdirSync(pastaLoja, { recursive: true });
  const nome = unico.nome || slug;
  gravar(arquivo, modelo(nome));
  historico("ficha-da-loja", "pasta da loja criada, com loja.md no modelo do produto. Próximo: completar a Ficha.");
  process.stdout.write(`Loja criada em ${pastaLoja}\nArquivos: loja.md, historico.md\n`);
} else if (modo === "ficha") {
  let texto = exigirLoja();
  if (!pares.length) sair("Falta ao menos um par --campo e --valor.");
  const atual = {};
  for (const l of tabela(secao(texto, "Ficha"))) atual[l["Campo"]] = l["Valor"];
  for (const { campo, valor } of pares) {
    const certo = FICHA_CAMPOS.find((c) => c.toLowerCase() === campo.toLowerCase());
    if (!certo) sair(`Campo desconhecido: "${campo}". Campos da Ficha: ${FICHA_CAMPOS.join("; ")}.`);
    if (certo === "Tipo de loja" && valor && !FAMILIAS.some((f) => f.toLowerCase() === valor.toLowerCase())) sair(`Tipo de loja deve ser um destes: ${FAMILIAS.join(", ")}.`);
    atual[certo] = valor.trim() || VAZIO;
  }
  // Campo que a Ficha antiga nem tinha nasce com o padrão do produto, se houver; senão, "(a preencher)".
  texto = gravarTabela(texto, "Ficha", ["Campo", "Valor"], FICHA_CAMPOS.map((c) => [c, atual[c] ?? FICHA_PADRAO[c] ?? VAZIO]));
  gravar(arquivo, texto);
  let loja = lerLoja(pastaLoja);
  // A etapa 2 acompanha a Ficha mínima; a pendência da Ficha fecha junto.
  const pronta = loja.faltaMinima.length === 0;
  texto = definirEtapa(texto, 2, pronta ? "pronta" : "em andamento");
  const pend = tabela(secao(texto, "Pendências")).map((l) => {
    const daFicha = /ficha mínima/i.test(l["Item"] || "");
    return [l["Item"], l["Etapa"], daFicha ? (pronta ? "feito" : "a fazer") : l["Situação"], l["Espera quem"]];
  });
  texto = gravarTabela(texto, "Pendências", ["Item", "Etapa", "Situação", "Espera quem"], pend);
  if (loja.preenchido(atual["Nome da loja"])) texto = texto.replace(/^# .+$/m, `# ${atual["Nome da loja"]}`);
  gravar(arquivo, texto);
  loja = lerLoja(pastaLoja);
  process.stdout.write(`Ficha gravada (${pares.length} campo(s)).\n`);
  process.stdout.write(pronta ? "Ficha mínima completa: etapa 2 pronta.\n" : `Falta na Ficha mínima: ${loja.faltaMinima.join(", ")}.\n`);
  if (loja.faltaResto.length) process.stdout.write(`Pode vir depois: ${loja.faltaResto.join(", ")}.\n`);
} else if (modo === "etapa") {
  const n = parseInt(unico.n, 10);
  const s = String(unico.situacao || "").toLowerCase();
  if (!Number.isInteger(n) || n < 0 || n > 10) sair("--n deve ser um número de 0 a 10.");
  if (!SITUACOES_ETAPA.includes(s)) sair(`--situacao deve ser: ${SITUACOES_ETAPA.join(", ")}.`);
  gravar(arquivo, definirEtapa(exigirLoja(), n, s));
  process.stdout.write(`Etapa ${n}: ${s}.\n`);
} else if (modo === "pendencia") {
  const texto = exigirLoja();
  const itens = itensDados.filter(Boolean);
  if (!itens.length) sair("Falta --item.");
  const s = String(unico.situacao || "a fazer").toLowerCase();
  if (!SITUACOES_PENDENCIA.includes(s)) sair(`--situacao deve ser: ${SITUACOES_PENDENCIA.join(", ")}.`);
  const linhas = tabela(secao(texto, "Pendências")).map((l) => [l["Item"], l["Etapa"], l["Situação"], quemEspera(l["Espera quem"])]);
  // --item pode se repetir: a mesma situação, etapa e espera valem para todos, numa gravação só.
  const feito = [];
  for (const item of itens) {
    const i = linhas.findIndex((l) => l[0].toLowerCase() === item.toLowerCase());
    if (i >= 0) {
      linhas[i][2] = s;
      if (unico.espera) linhas[i][3] = quemEspera(unico.espera);
      if (unico.etapa) linhas[i][1] = unico.etapa;
      feito.push(`Pendência atualizada: ${s}.`);
    } else {
      const espera = quemEspera(unico.espera);
      if (!ESPERA.includes(espera)) sair(`--espera deve ser: ${ESPERA.join(" ou ")} (pendência nova: "${item}"). Nada foi gravado.`);
      linhas.push([item, unico.etapa || "", s, espera]);
      feito.push("Pendência acrescentada.");
    }
  }
  gravar(arquivo, gravarTabela(texto, "Pendências", ["Item", "Etapa", "Situação", "Espera quem"], linhas));
  process.stdout.write(feito.join("\n") + "\n");
} else if (modo === "proximo") {
  if (!unico.texto) sair("Falta --texto.");
  gravar(arquivo, definirEstado(exigirLoja(), "Próximo passo", unico.texto.replace(/\r?\n+/g, " ").trim()));
  process.stdout.write("Próximo passo gravado.\n");
} else if (modo === "estado") {
  if (!pares.length) sair("Falta --campo e --valor.");
  let texto = exigirLoja();
  for (const { campo, valor } of pares) {
    const rotulos = ["Loja", "Pagamentos ativos", "Mercados", "Próximo passo"];
    const certo = rotulos.find((r) => r.toLowerCase() === campo.toLowerCase());
    if (!certo) sair(`Campo do estado desconhecido: "${campo}". Use: ${rotulos.join(", ")}.`);
    texto = definirEstado(texto, certo, valor);
  }
  gravar(arquivo, texto);
  process.stdout.write("Estado atual gravado.\n");
} else if (modo === "secao") {
  const livres = ["Tema", "Marketing e anúncios", "Ferramentas e acessos", "Logins e contas"];
  const titulo = livres.find((s) => s.toLowerCase() === String(unico.titulo || "").toLowerCase());
  if (!titulo) sair(`--titulo deve ser uma das seções livres: ${livres.join(", ")}. Ficha, estado, trilha e pendências têm modo próprio.`);
  // Uma linha por --linha (sem barra invertida: o gancho de permissão não aceita). --arquivo é lido a partir da pasta das lojas.
  let corpo = unico.arquivo ? readFileSync(resolve(pastaLojas, unico.arquivo), "utf8") : linhasDadas.length ? linhasDadas.join("\n") : String(unico.texto || "").replace(/\\n/g, "\n");
  // Segredo nunca entra no arquivo da loja; o login (um e-mail) pode entrar, a senha não.
  corpo = corpo.trim()
    .replace(/\b(shp(at|ca|ss|pa)_[A-Za-z0-9]{8,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{16,}|EAA[A-Za-z0-9]{30,})\b/g, "[segredo removido]")
    .replace(/((senha|password|token|secret)\s*[:=]\s*)\S+/gi, "$1[removido]");
  if (!corpo) sair('Falta o conteúdo da seção: --linha "<linha>" (uma por linha) ou --arquivo <arquivo>.');
  if (/^#{1,2} /m.test(corpo)) sair("O texto da seção não pode ter título de nível 1 ou 2 (# ou ##): ele quebraria o formato do loja.md.");
  gravar(arquivo, trocarSecao(exigirLoja(), titulo, corpo));
  process.stdout.write(`Seção "${titulo}" gravada.\n`);
} else if (modo === "produto") {
  const texto = exigirLoja();
  const handle = String(unico.handle || "").trim();
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(handle)) sair("Falta --handle <handle do produto na loja> (minúsculas, números e hífen).");
  const limpo = (v) => String(v || "").replace(/\|/g, "/").replace(/\r?\n+/g, " ").trim();
  const linhas = tabela(secao(texto, "Produtos")).map((l) => [l["Nome"], l["Handle"], l["Preço"], l["Coleção"], l["Fornecedor"]]);
  const i = linhas.findIndex((l) => l[1] === handle);
  if ("tirar" in unico) {
    if (i < 0) sair(`Não há produto com o handle "${handle}" na seção Produtos. Nada foi mudado.`, 0);
    linhas.splice(i, 1);
  } else if (i >= 0) {
    // Atualização: só muda o que foi passado.
    if (unico.nome) linhas[i][0] = limpo(unico.nome);
    if (unico.preco) linhas[i][2] = limpo(unico.preco);
    if (unico.colecao) linhas[i][3] = limpo(unico.colecao);
    if (unico.fornecedor) linhas[i][4] = limpo(unico.fornecedor);
  } else {
    if (!unico.nome) sair("Falta --nome: o nome do produto como está na loja.");
    linhas.push([limpo(unico.nome), handle, limpo(unico.preco) || VAZIO, limpo(unico.colecao) || "-", limpo(unico.fornecedor) || VAZIO]);
  }
  gravar(arquivo, gravarTabela(texto, "Produtos", ["Nome", "Handle", "Preço", "Coleção", "Fornecedor"], linhas));
  process.stdout.write(`Seção Produtos gravada: ${linhas.length} produto(s).\n`);
} else if (modo === "historico") {
  exigirLoja();
  if (!unico.texto) sair("Falta --texto.");
  historico(unico.skill || "guia", unico.texto);
  process.stdout.write("Linha gravada em historico.md\n");
} else if (modo === "faxina") {
  let texto = exigirLoja();
  const todas = tabela(secao(texto, "Pendências")).map((l) => [l["Item"], l["Etapa"], l["Situação"], quemEspera(l["Espera quem"])]);
  const saem = todas.filter((l) => ["feito", "decidido"].includes(String(l[2]).toLowerCase()));
  const ficam = todas.filter((l) => !saem.includes(l));
  // Primeiro o que espera o usuário, depois o que é do agente; dentro de cada grupo, a ordem em que estavam.
  const ordenadas = [...ficam.filter((l) => String(l[3]).toLowerCase() === "usuário"), ...ficam.filter((l) => String(l[3]).toLowerCase() !== "usuário")];
  process.stdout.write(`Saem das pendências e vão para o histórico (${saem.length}):\n` + (saem.map((l) => `- [etapa ${l[1] || "?"}] ${l[0]} (${l[2]})`).join("\n") || "- nada") + "\n");
  process.stdout.write(`Ficam (${ordenadas.length}), nesta ordem:\n` + (ordenadas.map((l) => `- [etapa ${l[1] || "?"}] ${l[0]} (espera: ${l[3]})`).join("\n") || "- nada") + "\n");
  if ("simular" in unico) {
    process.stdout.write("Simulação: nada foi gravado.\n");
  } else {
    for (const l of saem) historico("organizar", `pendência concluída (${l[2]}), etapa ${l[1] || "?"}: ${l[0]}`);
    texto = gravarTabela(texto, "Pendências", ["Item", "Etapa", "Situação", "Espera quem"], ordenadas);
    texto = definirEstado(texto, "Próximo passo", (lerLoja(pastaLoja).estado.proximo || "ver as pendências"));
    gravar(arquivo, texto);
    historico("organizar", `faxina do estado: ${saem.length} item(ns) movido(s) para o histórico.`);
    process.stdout.write("Faxina gravada.\n");
  }
} else {
  sair("Uso: node loja.mjs criar|ficha|etapa|pendencia|proximo|estado|secao|produto|historico|faxina --loja <subpasta> ...");
}

// O painel acompanha cada gravação: quem abre painel.html vê sempre o que está no loja.md.
if (!(modo === "faxina" && "simular" in unico)) {
  try {
    gravar(join(pastaLoja, "painel.html"), paginaPainel(coletarLoja(pastaLoja)));
    process.stdout.write(`Painel atualizado: ${join(pastaLoja, "painel.html")}\n`);
  } catch (e) {
    process.stdout.write(`O painel não foi atualizado (${e.message}). O loja.md está gravado.\n`);
  }
}
