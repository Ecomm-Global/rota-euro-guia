// Guia: funções comuns aos scripts. Só a biblioteca padrão do Node.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, platform } from "node:os";
import { spawnSync } from "node:child_process";

export const CATALOGO = "rota-euro";
export const ARQUIVO_REGRAS = join(".claude", "rules", "rota-euro.md");
export const VAZIO = "(a preencher)";

// Valores com que toda Ficha nasce (padrão do produto, D123 e D204). O usuário pode trocar depois.
// O cupom de boas-vindas também é padrão (10%), mas o código é escrito pelo agente no idioma da loja, quando o país é conhecido.
export const FICHA_PADRAO = {
  "Frete": "Grátis",
  "Prazo de entrega": "8 a 12 dias úteis",
  "Devolução": "14 dias, a loja paga o envio de volta",
  "Cupom soma com desconto por quantidade": "não",
  "Custo das imagens geradas": "mostrar duas opções: a econômica e a mais adequada",
};

export const FICHA_CAMPOS = [
  "Endereço .myshopify.com", "Nome da loja", "Domínio", "E-mail de atendimento", "Tipo de loja", "Largura",
  "Público", "País de venda", "Idioma", "Moeda", "Frete", "Prazo de entrega", "Devolução", "Cupom de boas-vindas",
  "Cupom soma com desconto por quantidade", "Meios de pagamento", "Conta Google da loja", "Limite de reembolso do atendimento",
  "Dados da empresa", "Tom dos textos", "Identidade visual", "Custo das imagens geradas", "Rastreamento", "Onde fica o DNS",
];
export const FICHA_MINIMA = [
  "Endereço .myshopify.com", "Tipo de loja", "Largura", "Público", "País de venda", "Idioma",
  "Frete", "Prazo de entrega", "Devolução", "Cupom de boas-vindas",
];
export const FAMILIAS = ["Moda", "Casa", "Beleza e bem-estar", "Pets", "Crianças", "Presentes e datas", "Variada"];
export const SITUACOES_ETAPA = ["não começou", "em andamento", "pronta", "pulada"];
export const SITUACOES_PENDENCIA = ["a fazer", "feito", "decidido"];
export const ESPERA = ["usuário", "agente"];
// Pastas criadas antes da troca de nome guardam "cliente" nesta coluna: lê-se como "usuário".
export function quemEspera(v) {
  const t = String(v || "").trim().toLowerCase();
  return ["cliente", "usuario", "usuário"].includes(t) ? "usuário" : t;
}

export function raizPlugin() {
  return resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
}

export function versaoPlugin(raiz = raizPlugin()) {
  try {
    return JSON.parse(readFileSync(join(raiz, ".claude-plugin", "plugin.json"), "utf8")).version || "0.0.0";
  } catch {
    return "0.0.0";
  }
}

export function ler(arquivo) {
  try {
    return readFileSync(arquivo, "utf8");
  } catch {
    return "";
  }
}

export function gravar(arquivo, texto) {
  mkdirSync(dirname(arquivo), { recursive: true });
  writeFileSync(arquivo, texto);
}

export function hoje() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function agora() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${hoje()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Compara "1.2.3" com "1.10.0". Devolve -1, 0 ou 1. Texto que não é versão conta como 0.0.0. */
export function compararVersao(a, b) {
  const n = (v) => String(v || "").trim().split(".").map((x) => parseInt(x, 10) || 0);
  const [x, y] = [n(a), n(b)];
  for (let i = 0; i < 3; i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0) ? -1 : 1;
  }
  return 0;
}

/** Tira do texto o que parece segredo ou e-mail, e o que quebraria uma linha de tabela. */
export function limpar(texto) {
  return String(texto ?? "")
    .replace(/\b(shp(at|ca|ss|pa)_[A-Za-z0-9]{8,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{16,}|EAA[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|xox[bp]-[A-Za-z0-9-]{10,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b/g, "[segredo removido]")
    .replace(/((senha|password|token|secret|chave)\s*[:=]\s*)\S+/gi, "$1[removido]")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[e-mail removido]")
    .replace(/\r?\n+/g, " ")
    .replace(/\|/g, "/")
    .trim();
}

export function escaparHtml(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Corpo de uma seção "## Título" (até a próxima "## "). A comparação ignora maiúsculas. */
export function secao(texto, titulo) {
  const linhas = texto.split(/\r?\n/);
  const alvo = titulo.toLowerCase();
  let dentro = false;
  const fora = [];
  for (const l of linhas) {
    if (/^## /.test(l)) {
      if (dentro) break;
      dentro = l.slice(3).trim().toLowerCase().startsWith(alvo);
      continue;
    }
    if (dentro) fora.push(l);
  }
  return fora.join("\n");
}

function celulas(linha) {
  return linha.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

/** Primeira tabela markdown de um trecho: lista de objetos pela linha de cabeçalho. */
export function tabela(trecho) {
  const linhas = trecho.split(/\r?\n/).filter((l) => l.trim().startsWith("|"));
  if (linhas.length < 2) return [];
  const cab = celulas(linhas[0]);
  return linhas
    .slice(1)
    .filter((l) => !/^\s*\|[\s:|-]+\|?\s*$/.test(l))
    .map((l) => {
      const c = celulas(l);
      const o = {};
      cab.forEach((nome, i) => (o[nome] = c[i] ?? ""));
      return o;
    });
}

export function linhaTabela(valores) {
  return "| " + valores.map((v) => String(v ?? "").replace(/\|/g, "/").replace(/\r?\n+/g, " ").trim()).join(" | ") + " |";
}

/** Troca o corpo de uma seção "## Título" por um corpo novo. Se a seção não existe, acrescenta no fim. */
export function trocarSecao(texto, titulo, corpoNovo) {
  const linhas = texto.split(/\r?\n/);
  const alvo = titulo.toLowerCase();
  let ini = -1;
  let fim = linhas.length;
  for (let i = 0; i < linhas.length; i++) {
    if (/^## /.test(linhas[i])) {
      if (ini >= 0) {
        fim = i;
        break;
      }
      if (linhas[i].slice(3).trim().toLowerCase().startsWith(alvo)) ini = i;
    }
  }
  const corpo = ["", ...corpoNovo.replace(/\s+$/, "").split("\n"), ""];
  if (ini < 0) return texto.replace(/\s*$/, "\n") + `\n## ${titulo}\n` + corpo.join("\n") + "\n";
  return [...linhas.slice(0, ini + 1), ...corpo, ...linhas.slice(fim)].join("\n");
}

/** As etapas da trilha, lidas da tabela "Etapas" de base/trilha.md do próprio plugin. */
export function etapasDaTrilha(raiz = raizPlugin()) {
  const t = tabela(secao(ler(join(raiz, "base", "trilha.md")), "Etapas"));
  return t.map((l) => ({
    n: parseInt(l["#"], 10),
    nome: l["Etapa"],
    modulo: l["Módulo"],
    skill: l["Skill"],
    pronta: l["Pronta quando"],
  })).filter((e) => Number.isInteger(e.n));
}

/** Classe de cor do módulo (a primeira palavra do nome do módulo, sem acento). */
export function classeModulo(modulo) {
  const m = String(modulo || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  for (const nome of ["guia", "loja", "produtos", "operacao", "criativos", "trafego", "minerador"]) {
    if (m.startsWith(nome)) return `mod-${nome}`;
  }
  return "";
}

const preenchido = (v) => v && v !== VAZIO && !/^\(.*\)$/.test(v) && !/^<.*>$/.test(v);

/** Lê o loja.md de uma pasta de loja. Devolve null se não há arquivo. */
export function lerLoja(pastaLoja) {
  const arquivo = join(pastaLoja, "loja.md");
  if (!existsSync(arquivo)) return null;
  const texto = ler(arquivo);
  const titulo = (texto.match(/^# (.+)$/m) || [])[1] || basename(pastaLoja);
  const ficha = {};
  for (const l of tabela(secao(texto, "Ficha"))) ficha[l["Campo"]] = l["Valor"] ?? "";
  // Ficha de antes de um campo novo com padrão: o campo que nem existe na tabela vale o padrão.
  if (Object.keys(ficha).length) for (const [c, v] of Object.entries(FICHA_PADRAO)) if (!(c in ficha)) ficha[c] = v;
  const estadoTxt = secao(texto, "Estado atual");
  const item = (rotulo) => {
    const m = estadoTxt.match(new RegExp(`^- ${rotulo}:\\s*(.*)$`, "mi"));
    return m ? m[1].trim() : "";
  };
  const trilha = tabela(secao(texto, "Trilha")).map((l) => ({
    n: parseInt(l["Etapa"], 10),
    nome: l["Nome"],
    situacao: (l["Situação"] || "").toLowerCase(),
    desde: l["Desde"] || "",
  })).filter((e) => Number.isInteger(e.n));
  const pendencias = tabela(secao(texto, "Pendências")).map((l) => ({
    item: l["Item"],
    etapa: l["Etapa"],
    situacao: (l["Situação"] || "").toLowerCase(),
    espera: quemEspera(l["Espera quem"]),
  })).filter((p) => p.item && !/^<.*>$/.test(p.item));
  const faltaMinima = FICHA_MINIMA.filter((c) => !preenchido(ficha[c]));
  const faltaResto = FICHA_CAMPOS.filter((c) => !FICHA_MINIMA.includes(c) && !preenchido(ficha[c]));
  const atual = trilha.find((e) => e.n >= 1 && e.situacao !== "pronta" && e.situacao !== "pulada") || null;
  const nomeFicha = preenchido(ficha["Nome da loja"]) ? ficha["Nome da loja"] : "";
  return {
    pasta: pastaLoja,
    slug: basename(pastaLoja),
    arquivo,
    texto,
    nome: nomeFicha || titulo,
    ficha,
    faltaMinima,
    faltaResto,
    estado: {
      atualizado: (estadoTxt.match(/Atualizado em (\d{4}-\d{2}-\d{2})/) || [])[1] || "",
      loja: item("Loja"),
      pagamentos: item("Pagamentos ativos"),
      mercados: item("Mercados"),
      proximo: item("Próximo passo"),
    },
    trilha,
    etapaAtual: atual,
    pendencias,
    aFazer: pendencias.filter((p) => p.situacao === "a fazer"),
    esperaUsuario: pendencias.filter((p) => p.situacao === "a fazer" && p.espera === "usuário"),
    concluidas: pendencias.filter((p) => p.situacao === "feito" || p.situacao === "decidido"),
    preenchido,
  };
}

/** Subpastas da pasta das lojas que têm loja.md (um nível abaixo). */
/**
 * Os candidatos de uma pasta (a pasta das lojas, antes de existir loja, ou a pasta de uma loja): o que o módulo
 * Minerador ou o caminho manual da etapa 0 gravou em candidatos.md. Formato na seção 5 de estrutura.md.
 */
export function lerCandidatos(pasta) {
  const arquivo = join(pasta, "candidatos.md");
  const txt = ler(arquivo);
  const linhas = tabela(txt).filter((l) => String(l["Produto"] || "").trim());
  const dito = (rotulo) => {
    const m = txt.match(new RegExp(`^- ${rotulo}:[ \\t]*(.+)$`, "m"));
    return m ? m[1].trim() : "";
  };
  const decisao = (l) => String(l["Decisão"] || "").trim().toLowerCase();
  const pagina = join(pasta, "candidatos", "painel.html");
  return {
    existe: Boolean(txt),
    total: linhas.length,
    escolhidos: linhas.filter((l) => decisao(l).startsWith("escolhido")).map((l) => l["Produto"]),
    emAnalise: linhas.filter((l) => !decisao(l) || decisao(l).startsWith("em análise")).length,
    pais: dito("País de venda pretendido"),
    tipo: dito("Tipo de loja pretendido"),
    pagina: existsSync(pagina) ? join("candidatos", "painel.html") : "",
  };
}

export function acharLojas(pastaLojas) {
  let nomes = [];
  try {
    nomes = readdirSync(pastaLojas);
  } catch {
    return [];
  }
  return nomes
    .filter((n) => !n.startsWith(".") && !n.startsWith("_") && n !== "node_modules")
    .map((n) => join(pastaLojas, n))
    .filter((p) => {
      try {
        return statSync(p).isDirectory() && existsSync(join(p, "loja.md"));
      } catch {
        return false;
      }
    })
    .sort();
}

/** Onde esta pasta está em relação a uma pasta das lojas. */
export function situarPasta(pasta) {
  const p = resolve(pasta);
  if (existsSync(join(p, "_sistema"))) return { tipo: "lojas", pastaLojas: p };
  // Sobe pelas pastas de cima: um comando rodado de dentro de <loja>/tema/ continua achando a pasta das lojas.
  for (let acima = dirname(p), antes = p; acima !== antes; antes = acima, acima = dirname(acima)) {
    if (existsSync(join(acima, "_sistema"))) return { tipo: "subpasta", pastaLojas: acima };
  }
  return { tipo: "fora", pastaLojas: null };
}

/** Acrescenta uma linha a um arquivo de registro em tabela, criando o arquivo com o cabeçalho se faltar. */
export function registrar(arquivo, titulo, colunas, valores) {
  if (!existsSync(arquivo)) {
    gravar(arquivo, `# ${titulo}\n\nFica neste computador. Só sai daqui se você mandar.\n\n${linhaTabela(colunas)}\n${linhaTabela(colunas.map(() => "---"))}\n`);
  }
  appendFileSync(arquivo, linhaTabela(valores.map(limpar)) + "\n");
}

export const COLUNAS_INSTALACAO = ["Quando", "Passo", "Resultado", "Detalhe"];
export const COLUNAS_USO = ["Quando", "Skill", "Loja", "Pedido", "O que fez", "Sim do usuário", "Erro", "Próximo passo"];

export function registrarInstalacao(pastaLojas, passo, resultado, detalhe = "") {
  registrar(join(pastaLojas, "_sistema", "registro", "instalacao.md"), "Registro da instalação", COLUNAS_INSTALACAO, [agora(), passo, resultado, detalhe || "-"]);
}

/** Roda um comando sem shell. Devolve { ok, saida, erro, codigo }. Nunca lança. */
/**
 * Caminho de um programa. Olha o PATH e depois os lugares de costume no Mac,
 * porque o aplicativo nem sempre chama os scripts com o mesmo PATH do Terminal.
 */
export function programa(nome) {
  const w = rodar(platform() === "win32" ? "where" : "which", [nome]);
  if (w.ok && w.saida) return w.saida.split(/\r?\n/)[0];
  return [join(homedir(), ".local", "bin", nome), "/opt/homebrew/bin/" + nome, "/usr/local/bin/" + nome].find((c) => existsSync(c)) || "";
}

export function rodar(comando, args = [], opcoes = {}) {
  // Nunca lança erro. Guarda as duas saídas: alguns programas (codesign, gh) escrevem na de erro mesmo quando dá certo.
  const r = spawnSync(comando, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000, ...opcoes });
  const ok = !r.error && r.status === 0;
  return {
    ok,
    saida: String(r.stdout || "").trim(),
    erro: String(r.stderr || (r.error && r.error.message) || "").trim(),
    codigo: typeof r.status === "number" ? r.status : -1,
    ausente: Boolean(r.error && r.error.code === "ENOENT"),
  };
}

/** Lê os argumentos "--nome valor" e "--nome" (verdadeiro). O que não começa com "--" vai para "_". */
export function argumentos(lista = process.argv.slice(2)) {
  const a = { _: [] };
  for (let i = 0; i < lista.length; i++) {
    const x = lista[i];
    if (x.startsWith("--")) {
      const nome = x.slice(2);
      const prox = lista[i + 1];
      if (prox === undefined || prox.startsWith("--")) a[nome] = true;
      else {
        a[nome] = prox;
        i++;
      }
    } else a._.push(x);
  }
  return a;
}

export function pastaClaude() {
  return process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
}

export function sair(mensagem, codigo = 1) {
  process.stderr.write(mensagem.replace(/\s*$/, "\n"));
  process.exit(codigo);
}
