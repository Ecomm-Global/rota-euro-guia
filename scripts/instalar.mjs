// Guia: prepara a pasta das lojas. Não fala com a internet e não mexe em nenhuma loja.
// Uso: node instalar.mjs <pasta-das-lojas> [--so-base] [--sem-git]
//   --so-base  grava de novo só a base e as regras (usado na atualização e pelo gancho de início)
//   --sem-git  não inicia o git nem faz commit
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, join, resolve, dirname, sep } from "node:path";
import { homedir, userInfo, platform } from "node:os";
import {
  CATALOGO, ARQUIVO_REGRAS, COLUNAS_USO, argumentos, gravar, ler, linhaTabela, pastaClaude, raizPlugin,
  registrarInstalacao, rodar, versaoPlugin,
} from "./lib/comum.mjs";
import { varrer } from "./lib/varrer.mjs";

const MARCA_INI = "# >>> rota-euro (bloco do produto; a atualização grava de novo)";
const MARCA_FIM = "# <<< rota-euro";
const IGNORAR = [
  "# Mídia fica no computador, não no git",
  "*.jpg", "*.jpeg", "*.png", "*.webp", "*.gif", "*.avif", "*.heic", "*.mp4", "*.mov", "*.webm", "*.wav", "*.mp3", "*.m4a",
  "*.pdf", "*.zip", "*.psd",
  "# Segredos",
  ".env", ".env.*", "!.env.example", ".dev.vars", "*.pem",
  "# Gerado ou trazido pelo produto",
  "_sistema/", "*/painel.html", "*/candidatos/painel.html", "*/tema/", "node_modules/", ".DS_Store", "*.log",
];

/** Grava a parte aberta da base e o arquivo de regras. Devolve a versão gravada. */
export function gravarBase(pastaLojas) {
  const raiz = raizPlugin();
  const versao = versaoPlugin(raiz);
  const sistema = join(pastaLojas, "_sistema");
  mkdirSync(join(sistema, "base"), { recursive: true });
  cpSync(join(raiz, "base"), join(sistema, "base"), { recursive: true, force: true });
  gravar(join(pastaLojas, ARQUIVO_REGRAS), ler(join(raiz, "base", "regras.md")));
  gravar(join(sistema, "versao-guia.txt"), versao + "\n");
  return versao;
}

/**
 * Guarda num commit o arquivo de regras, que é do produto e fica no git da pasta. Só esse arquivo entra no commit,
 * nada é enviado ao GitHub. Devolve "" quando não havia o que guardar.
 */
export function guardarRegras(pastaLojas, versao) {
  if (!existsSync(join(pastaLojas, ".git")) || !gitDisponivel()) return "";
  const git = (...a) => rodar("git", ["-C", pastaLojas, ...a]);
  if (resolve(git("rev-parse", "--show-toplevel").saida || "") !== resolve(pastaLojas)) return "";
  if (!git("status", "--porcelain", "--", ARQUIVO_REGRAS).saida) return "";
  git("add", "--", ARQUIVO_REGRAS);
  const c = git("commit", "-m", `Regras do produto atualizadas (Guia ${versao})`, "--", ARQUIVO_REGRAS);
  return c.ok ? "ok" : "falhou";
}

/** O git de verdade está instalado? No macOS, o atalho da Apple abre uma janela se as ferramentas faltam. */
export function gitDisponivel() {
  if (platform() === "darwin" && !rodar("xcode-select", ["-p"]).ok && !existsSync("/opt/homebrew/bin/git") && !existsSync("/usr/local/bin/git")) return false;
  return rodar("git", ["--version"]).ok;
}

function recusar(pasta) {
  if (pasta === resolve(homedir()) || pasta === resolve(sep)) {
    return "Esta é a pasta pessoal do computador inteira. Crie uma pasta só para as lojas (por exemplo, minhas-lojas) e abra o Claude nela.";
  }
  if (existsSync(join(pasta, "loja.md"))) {
    return "Esta é a pasta de uma loja. Abra o Claude na pasta das lojas, um nível acima.";
  }
  const acima = dirname(pasta);
  if (acima !== pasta && existsSync(join(acima, "_sistema"))) {
    return `A pasta das lojas já existe um nível acima (${acima}). Abra o Claude nela.`;
  }
  return "";
}

export function gravarIgnorar(pastaLojas) {
  const arquivo = join(pastaLojas, ".gitignore");
  const bloco = [MARCA_INI, ...IGNORAR, MARCA_FIM].join("\n");
  const atual = ler(arquivo);
  const i = atual.indexOf(MARCA_INI);
  const f = atual.indexOf(MARCA_FIM);
  let novo;
  if (i >= 0 && f > i) novo = atual.slice(0, i) + bloco + atual.slice(f + MARCA_FIM.length);
  else novo = (atual.trim() ? atual.replace(/\s*$/, "\n\n") : "") + bloco + "\n";
  gravar(arquivo, novo);
}

function prepararGit(pastaLojas) {
  if (!gitDisponivel()) return ["adiado", "git não está instalado neste computador"];
  const git = (...a) => rodar("git", ["-C", pastaLojas, ...a]);
  const jaEra = git("rev-parse", "--is-inside-work-tree").ok;
  if (jaEra) {
    const topo = git("rev-parse", "--show-toplevel").saida;
    if (resolve(topo) !== pastaLojas) return ["adiado", `a pasta está dentro de outro repositório (${topo}); nada foi iniciado`];
    return ["ok", "a pasta já era um repositório; nenhum commit feito pela instalação"];
  }
  const ini = git("init", "-b", "main");
  if (!ini.ok) return ["falhou", ini.erro || ini.saida];
  if (!git("config", "user.name").saida) {
    const nome = (platform() === "darwin" && rodar("id", ["-F"]).saida) || userInfo().username;
    git("config", "user.name", nome);
    git("config", "user.email", `${userInfo().username}@sem-email.invalid`);
  }
  git("add", "-A");
  const lista = git("diff", "--cached", "--name-only").saida.split("\n").filter(Boolean);
  const achados = varrer(lista.map((a) => join(pastaLojas, a)));
  if (achados.length) {
    git("reset");
    return ["falhou", "possível segredo em: " + achados.map((a) => `${a.arquivo.replace(pastaLojas + sep, "")} (${a.tipo})`).join("; ") + ". Nada foi gravado no git."];
  }
  const c = git("commit", "-m", "Pasta das lojas preparada pelo Guia");
  if (!c.ok) return ["falhou", c.erro || c.saida];
  return ["ok", `repositório iniciado, ${lista.length} arquivos no primeiro commit`];
}

/** Conforto (D85): se o plugin de base está instalado, roda a cópia dele agora. O caminho que vale é o gancho da base. */
function baseReservada(pastaLojas) {
  const registro = join(pastaClaude(), "plugins", "installed_plugins.json");
  let caminho = "";
  try {
    const plugins = JSON.parse(readFileSync(registro, "utf8")).plugins || {};
    for (const [nome, valor] of Object.entries(plugins)) {
      if (nome !== `base@${CATALOGO}`) continue;
      const entradas = Array.isArray(valor) ? valor : [valor];
      const achada = entradas.find((e) => e && e.installPath && existsSync(join(e.installPath, "scripts", "copiar.mjs")));
      if (achada) caminho = achada.installPath;
    }
  } catch {
    /* registro ausente ou em outro formato: segue sem ele */
  }
  if (!caminho) return ["pulado", "nenhum módulo instalado; os padrões por tipo de loja e por país chegam junto com o primeiro módulo"];
  const r = rodar(process.execPath, [join(caminho, "scripts", "copiar.mjs"), pastaLojas]);
  return r.ok ? ["ok", r.saida] : ["falhou", r.erro || r.saida];
}

async function principal() {
  const a = argumentos();
  const pastaLojas = resolve(a._[0] || process.cwd());
  const linhas = [];
  const passo = (nome, resultado, detalhe = "") => {
    registrarInstalacao(pastaLojas, nome, resultado, detalhe);
    linhas.push(`${resultado.toUpperCase().padEnd(7)} ${nome}${detalhe ? ": " + detalhe : ""}`);
  };

  if (!existsSync(pastaLojas)) {
    process.stderr.write(`A pasta ${pastaLojas} não existe.\n`);
    process.exit(2);
  }
  const motivo = recusar(pastaLojas);
  if (motivo) {
    process.stderr.write(motivo + "\n");
    process.exit(2);
  }

  if (a["so-base"]) {
    const v = gravarBase(pastaLojas);
    passo("Base e regras gravadas de novo", "ok", `Guia ${v}`);
    const g = guardarRegras(pastaLojas, v);
    if (g) passo("Regras guardadas no git desta pasta", g, "só neste computador; nada foi enviado");
    process.stdout.write(linhas.join("\n") + "\n");
    return;
  }

  mkdirSync(join(pastaLojas, "_sistema", "registro"), { recursive: true });
  passo("Pasta das lojas", "ok", pastaLojas);
  // As ferramentas do computador entram no registro, para quem for ajudar depois saber o que havia na hora.
  try {
    const { conferir } = await import("./conferir.mjs");
    for (const i of conferir()) registrarInstalacao(pastaLojas, `Ferramenta: ${i.nome}`, i.situacao === "ok" ? "ok" : i.nome === "Git" ? "falhou" : "adiado", i.detalhe);
  } catch {
    // a conferência é só um retrato; a instalação segue sem ela
  }
  if (pastaLojas.includes("Mobile Documents")) passo("Aviso", "ok", "esta pasta fica no iCloud Drive; o git e o iCloud juntos costumam dar conflito. Prefira uma pasta fora do iCloud.");

  try {
    const v = gravarBase(pastaLojas);
    passo("Base do produto em _sistema/base", "ok", `Guia ${v}`);
    passo(`Regras em ${ARQUIVO_REGRAS}`, "ok");
  } catch (e) {
    passo("Base do produto em _sistema/base", "falhou", e.message);
    process.stdout.write(linhas.join("\n") + "\n");
    process.exit(1);
  }

  const uso = join(pastaLojas, "_sistema", "registro", "uso.md");
  if (!existsSync(uso)) {
    gravar(uso, `# Registro de uso\n\nFica neste computador. Só sai daqui se você mandar.\n\n${linhaTabela(COLUNAS_USO)}\n${linhaTabela(COLUNAS_USO.map(() => "---"))}\n`);
  }
  passo("Registro em _sistema/registro", "ok");

  gravarIgnorar(pastaLojas);
  passo("Arquivo .gitignore", "ok", "mídia, segredos e arquivos gerados ficam fora do git");

  const candidatos = join(pastaLojas, "candidatos.md");
  if (!existsSync(candidatos)) {
    gravar(candidatos, "# Candidatos\n\nProdutos analisados antes de existir loja.\n\n| Produto | Link | País | Tipo de loja | Analisado em | Folha | Decisão |\n|---|---|---|---|---|---|---|\n");
    passo("Arquivo candidatos.md", "ok");
  }

  if (a["sem-git"]) passo("Git", "pulado", "pedido na chamada");
  else passo("Git", ...prepararGit(pastaLojas));

  passo("Padrões por tipo de loja e por país", ...baseReservada(pastaLojas));

  process.stdout.write(linhas.join("\n") + "\n");
  process.stdout.write(`\nRegistro: ${join(pastaLojas, "_sistema", "registro", "instalacao.md")}\n`);
  if (linhas.some((l) => l.startsWith("FALHOU"))) process.exit(1);
}

if (process.argv[1] && basename(process.argv[1]) === "instalar.mjs") principal();
