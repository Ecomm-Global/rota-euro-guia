// Guia: junta, sem gravar nada, o que as skills precisam saber da pasta das lojas e de cada loja.
// Uso: node coleta.mjs [--pasta <pasta-das-lojas>] [--loja <subpasta>] [--json]
import { existsSync, readdirSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import {
  ARQUIVO_REGRAS, acharLojas, argumentos, compararVersao, etapasDaTrilha, ler, lerCandidatos, lerLoja, raizPlugin, rodar, sair,
  secao, situarPasta, tabela, versaoPlugin,
} from "./lib/comum.mjs";
import { gitDisponivel } from "./instalar.mjs";

function dataDe(arquivo) {
  try {
    const d = statSync(arquivo).mtime;
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; // data local, a mesma do resto do produto
  } catch {
    return "";
  }
}

function maisRecente(pasta, filtro = /\.md$/) {
  try {
    const nomes = readdirSync(pasta).filter((n) => filtro.test(n)).sort();
    return nomes.length ? join(pasta, nomes[nomes.length - 1]) : "";
  } catch {
    return "";
  }
}

export function coletarPasta(pastaLojas) {
  const versaoGuia = versaoPlugin();
  const versaoGravada = ler(join(pastaLojas, "_sistema", "versao-guia.txt")).trim();
  const instalacao = tabela(ler(join(pastaLojas, "_sistema", "registro", "instalacao.md")));
  const git = { instalado: gitDisponivel(), repositorio: false, semCommit: 0, remoto: "", atras: null };
  if (git.instalado) {
    const g = (...a) => rodar("git", ["-C", pastaLojas, ...a], { timeout: 8000 });
    const topo = g("rev-parse", "--show-toplevel");
    git.repositorio = topo.ok && resolve(topo.saida) === pastaLojas;
    if (git.repositorio) {
      git.semCommit = g("status", "--porcelain").saida.split("\n").filter(Boolean).length;
      git.remoto = g("remote", "get-url", "origin").saida;
      const at = g("rev-list", "--count", "HEAD..@{u}");
      if (at.ok) git.atras = parseInt(at.saida, 10) || 0;
    }
  }
  // Só a última situação de cada passo interessa: um passo que falhou e depois passou não é mais falha.
  const ultimo = new Map();
  for (const l of instalacao) ultimo.set(l["Passo"], l);
  return {
    pastaLojas,
    pastaGuia: raizPlugin(),
    versaoGuia,
    versaoGravada,
    baseAtrasada: compararVersao(versaoGravada, versaoGuia) < 0,
    regras: existsSync(join(pastaLojas, ARQUIVO_REGRAS)),
    baseReservada: existsSync(join(pastaLojas, "_sistema", "base", "padroes")),
    candidatos: lerCandidatos(pastaLojas),
    git,
    instalacao: {
      passos: instalacao.length,
      falhou: [...ultimo.values()].filter((l) => l["Resultado"] === "falhou").map((l) => `${l["Passo"]}: ${l["Detalhe"]}`),
      // o retrato das ferramentas ("Ferramenta: ...") não entra aqui: Shopify CLI e Chrome adiados são o normal no começo
      adiado: [...ultimo.values()].filter((l) => l["Resultado"] === "adiado" && !String(l["Passo"]).startsWith("Ferramenta:")).map((l) => `${l["Passo"]}: ${l["Detalhe"]}`),
    },
  };
}

export function coletarLoja(pastaLoja) {
  const loja = lerLoja(pastaLoja);
  if (!loja) return null;
  const etapas = etapasDaTrilha();
  const def = (n) => etapas.find((e) => e.n === n) || {};
  const historico = ler(join(pastaLoja, "historico.md")).split("\n").filter((l) => /^- \d{4}-\d{2}-\d{2}/.test(l));
  const ultimaHist = historico.length ? historico[historico.length - 1] : "";
  const folhas = [];
  const folha = (rotulo, arquivo) => arquivo && existsSync(arquivo) && folhas.push({ rotulo, arquivo: arquivo.replace(pastaLoja + "/", "") });
  folha("Histórico", join(pastaLoja, "historico.md"));
  const candidatos = lerCandidatos(pastaLoja);
  if (candidatos.total) folha(`Produtos analisados (${candidatos.total})`, join(pastaLoja, candidatos.pagina || "candidatos.md"));
  folha("Relatório de lançamento", maisRecente(join(pastaLoja, "dados", "lancamento")));
  folha("Plano do mês", join(pastaLoja, "marketing", "estrategia.md"));
  folha("Campanhas", join(pastaLoja, "marketing", "campanhas.md"));
  // Só a revisão de verdade (<data>.md); o ensaio com dados de exemplo leva "-exemplo" no nome e não entra no painel.
  folha("Resumo da semana", maisRecente(join(pastaLoja, "marketing", "resumos"), /^\d{4}-\d{2}-\d{2}\.md$/));
  // Módulo Operação: o que o fornecedor (etapa 7) e o atendimento (etapa 10) deixam na pasta da loja.
  folha("Fornecedor: condições", join(pastaLoja, "dados", "fornecedor", "condicoes.md"));
  folha("Fornecedor: custos reais", join(pastaLoja, "dados", "fornecedor", "custos.md"));
  folha("Fornecedor: última cotação", maisRecente(join(pastaLoja, "dados", "fornecedor", "cotacoes")));
  folha("Atendimento: regras", join(pastaLoja, "atendimento", "regras.md"));
  folha("Atendimento: respostas", join(pastaLoja, "atendimento", "respostas.md"));
  folha("Atendimento: registro", join(pastaLoja, "atendimento", "registro.md"));
  try {
    for (const p of readdirSync(join(pastaLoja, "produtos"))) folha(`Oferta: ${p}`, join(pastaLoja, "produtos", p, "oferta.md"));
  } catch {
    /* sem produtos ainda */
  }
  // A seção Produtos do loja.md (etapa 4) e, de cada produto, se já existe a ficha de oferta (etapa 5).
  const produtos = tabela(secao(loja.texto, "Produtos")).filter((l) => String(l["Handle"] || "").trim()).map((l) => ({
    nome: l["Nome"], handle: l["Handle"], preco: l["Preço"], colecao: l["Coleção"], fornecedor: l["Fornecedor"],
    oferta: existsSync(join(pastaLoja, "produtos", l["Handle"], "oferta.md")),
  }));
  const painel = join(pastaLoja, "painel.html");
  return {
    slug: loja.slug,
    nome: loja.nome,
    ficha: loja.ficha,
    faltaMinima: loja.faltaMinima,
    faltaResto: loja.faltaResto,
    estado: loja.estado,
    trilha: loja.trilha.map((e) => ({ ...e, modulo: def(e.n).modulo || "", skill: def(e.n).skill || "", prontaQuando: def(e.n).pronta || "" })),
    etapaAtual: loja.etapaAtual ? { ...loja.etapaAtual, modulo: def(loja.etapaAtual.n).modulo || "", skill: def(loja.etapaAtual.n).skill || "", prontaQuando: def(loja.etapaAtual.n).pronta || "" } : null,
    aFazer: loja.aFazer,
    esperaUsuario: loja.esperaUsuario,
    concluidas: loja.concluidas,
    ultimaLinhaHistorico: ultimaHist.slice(0, 300),
    estadoDefasado: Boolean(loja.estado.atualizado && ultimaHist && ultimaHist.slice(2, 12) > loja.estado.atualizado),
    painel: existsSync(painel) ? { data: dataDe(painel), antigo: statSync(painel).mtimeMs < statSync(loja.arquivo).mtimeMs } : null,
    folhas,
    candidatos,
    produtos,
  };
}

function textoPasta(p) {
  const l = [];
  l.push(`PASTA DAS LOJAS: ${p.pastaLojas}`);
  l.push(`GUIA: versão ${p.versaoGuia} em ${p.pastaGuia}`);
  l.push(`BASE NESTA PASTA: ${p.versaoGravada || "(sem marca de versão)"}${p.baseAtrasada ? " (atrás do Guia instalado: gravar de novo)" : ""} · regras: ${p.regras ? "ok" : "FALTAM"} · padrões e países: ${p.baseReservada ? "presentes" : "ausentes (normal para quem não tem módulo)"}`);
  if (!p.git.instalado) l.push("GIT: não instalado neste computador");
  else if (!p.git.repositorio) l.push("GIT: a pasta ainda não é um repositório");
  else l.push(`GIT: ${p.git.semCommit} arquivo(s) sem commit · cópia no GitHub: ${p.git.remoto ? "sim" : "não há"}${p.git.atras ? ` · ${p.git.atras} commit(s) atrás do GitHub` : ""}`);
  l.push(`INSTALAÇÃO: ${p.instalacao.passos} linha(s) no registro${p.instalacao.falhou.length ? " · FALHOU: " + p.instalacao.falhou.join(" | ") : ""}${p.instalacao.adiado.length ? " · adiado: " + p.instalacao.adiado.join(" | ") : ""}`);
  l.push(textoCandidatos(p.candidatos, "CANDIDATOS (antes de existir loja)"));
  return l.join("\n");
}

function textoCandidatos(c, rotulo) {
  if (!c.total) return `${rotulo}: nenhum produto analisado`;
  const dito = [c.pais ? `país pretendido: ${c.pais}` : "", c.tipo ? `tipo de loja pretendido: ${c.tipo}` : ""].filter(Boolean).join(" · ");
  return `${rotulo}: ${c.total} analisado(s) · escolhido(s): ${c.escolhidos.length ? c.escolhidos.map((x) => x.slice(0, 60)).join("; ") : "nenhum"} · ${c.emAnalise} em análise${dito ? " · " + dito : ""}`;
}

function textoLoja(j) {
  const f = j.ficha;
  const v = (c) => (f[c] && !/^\(.*\)$/.test(f[c]) ? f[c] : "?");
  const l = [];
  l.push(`== ${j.slug}: ${j.nome} ==`);
  l.push(`Ficha: ${v("Tipo de loja")} · ${v("Largura")} · ${v("País de venda")} (${v("Idioma")}) · loja: ${j.estado.loja || "?"} · endereço: ${v("Endereço .myshopify.com")}`);
  l.push(j.faltaMinima.length ? `Ficha mínima: FALTA ${j.faltaMinima.join(", ")}` : "Ficha mínima: completa");
  if (j.faltaResto.length) l.push(`Pode vir depois: ${j.faltaResto.join(", ")}`);
  if (j.etapaAtual) l.push(`Etapa atual: ${j.etapaAtual.n} ${j.etapaAtual.nome} (${j.etapaAtual.situacao}${j.etapaAtual.desde ? " desde " + j.etapaAtual.desde : ""}) · módulo: ${j.etapaAtual.modulo} · skill: ${j.etapaAtual.skill}`);
  else l.push("Etapa atual: todas as etapas prontas ou puladas");
  if (j.etapaAtual) l.push(`Pronta quando: ${j.etapaAtual.prontaQuando}`);
  l.push("Trilha: " + j.trilha.map((e) => `${e.n} ${e.situacao}`).join(" | "));
  l.push(`Pendências a fazer: ${j.aFazer.length} (${j.esperaUsuario.length} espera(m) o usuário)`);
  j.aFazer.slice(0, 12).forEach((p, i) => l.push(`  ${i + 1}. [etapa ${p.etapa || "?"}] ${p.item.slice(0, 220)} (${p.espera})`));
  if (j.aFazer.length > 12) l.push(`  ... e mais ${j.aFazer.length - 12}`);
  if (j.concluidas.length) l.push(`Concluídas esperando faxina: ${j.concluidas.length}`);
  l.push(`Próximo passo gravado: ${j.estado.proximo || "(nenhum)"}`);
  l.push(`Estado atual de ${j.estado.atualizado || "?"}${j.estadoDefasado ? " (mais antigo que o histórico: defasado)" : ""} · última linha do histórico: ${j.ultimaLinhaHistorico || "(vazio)"}`);
  l.push(j.painel ? `Painel: gerado em ${j.painel.data}${j.painel.antigo ? " (mais antigo que o loja.md: gerar de novo)" : ""}` : "Painel: ainda não gerado");
  if (j.candidatos.total) l.push(textoCandidatos(j.candidatos, "Candidatos da loja (etapa 0)"));
  if (j.produtos.length) l.push(`Produtos da loja (${j.produtos.length}): ` + j.produtos.map((p) => `${p.nome} [${p.handle}] ${p.preco}${p.oferta ? ", com ficha de oferta" : ", SEM ficha de oferta"}`).join(" | "));
  if (j.folhas.length) l.push("Folhas: " + j.folhas.map((x) => x.arquivo).join(", "));
  return l.join("\n");
}

function principal() {
  const a = argumentos();
  const onde = situarPasta(resolve(a.pasta && a.pasta !== true ? a.pasta : process.cwd()));
  if (!onde.pastaLojas) sair("Esta pasta não é uma pasta das lojas preparada (falta _sistema/). Rode a instalação do Guia primeiro.");
  const pasta = coletarPasta(onde.pastaLojas);
  let pastas = acharLojas(onde.pastaLojas);
  if (a.loja && a.loja !== true) {
    pastas = pastas.filter((p) => p.endsWith("/" + a.loja) || p.endsWith("\\" + a.loja));
    if (!pastas.length) sair(`Não achei a loja "${a.loja}" em ${onde.pastaLojas}.`);
  }
  const lojas = pastas.map(coletarLoja).filter(Boolean);
  if (a.json) {
    process.stdout.write(JSON.stringify({ pasta, lojas }, null, 2) + "\n");
    return;
  }
  const partes = [textoPasta(pasta), `LOJAS: ${lojas.length}${onde.tipo === "subpasta" ? " (atenção: a conversa abriu numa subpasta; o certo é abrir a pasta das lojas)" : ""}`];
  for (const j of lojas) partes.push("", textoLoja(j));
  process.stdout.write(partes.join("\n") + "\n");
}

if (process.argv[1] && basename(process.argv[1]) === "coleta.mjs") principal();
