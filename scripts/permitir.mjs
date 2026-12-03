// Guia: gancho de antes de cada comando. Libera, sem pedir permissão, só os scripts do próprio Guia
// que trabalham dentro da pasta das lojas. Todo o resto segue o caminho normal de permissão do Claude Code.
//
// Fica de fora, de propósito, o que sai do computador ou mexe no que está instalado:
//   github.mjs criar   (cria repositório na conta do cliente)
//   atualizar.mjs      (troca a versão dos plugins)
// Para esses, o aplicativo pede a permissão como sempre.
//
// O gancho nunca nega nada e nunca falha: na dúvida, não diz nada.
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)));
const LIVRES = ["conferir.mjs", "coleta.mjs", "trilha.mjs", "loja.mjs", "painel.mjs", "registro.mjs", "instalar.mjs"];
const GITHUB_LIVRES = ["situacao", "guardar"];
const NOME_PLUGIN = "guia";
// O que o shell interpretaria fora de aspas e que aqui não se aceita.
const PROIBIDOS = ["$", "`", "\\", "|", "&", "<", ">", "(", ")", "{", "}", "*", "?", "~", "!", "#", "\r"];

/**
 * Quebra a linha de comando em comandos simples separados por "&&", ";" ou quebra de linha.
 * Devolve null se houver qualquer coisa que o shell interpretaria além de aspas:
 * variável, substituição, redirecionamento, barra vertical, parênteses, "&" sozinho.
 */
export function quebrar(linha) {
  const comandos = [[]];
  let atual = null; // palavra em construção
  let aspas = null;
  const fecha = () => {
    if (atual !== null) comandos[comandos.length - 1].push(atual);
    atual = null;
  };
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (aspas === "'") {
      if (c === "'") aspas = null;
      else atual += c;
    } else if (aspas === '"') {
      if (c === '"') aspas = null;
      else if (c === "$" || c === "`" || c === "\\") return null;
      else atual += c;
    } else if (c === "'" || c === '"') {
      aspas = c;
      if (atual === null) atual = "";
    } else if (c === " " || c === "\t") {
      fecha();
    } else if ((c === "&" && linha[i + 1] === "&") || c === ";" || c === "\n") {
      fecha();
      if (c === "&") i++;
      // separador repetido ou linha em branco: não abre comando vazio
      if (comandos[comandos.length - 1].length) comandos.push([]);
    } else if (PROIBIDOS.includes(c)) {
      return null;
    } else {
      atual = (atual ?? "") + c;
    }
  }
  if (aspas) return null;
  fecha();
  if (!comandos[comandos.length - 1].length) comandos.pop();
  return comandos.length ? comandos : null;
}

/** Um "cd" só passa se o destino é a pasta da conversa, a pasta das lojas ou uma pasta dentro dela. */
function dentroDasLojas(destino, pastaConversa) {
  const alvo = resolve(pastaConversa, destino);
  if (alvo === resolve(pastaConversa)) return true;
  for (let atual = resolve(pastaConversa), antes = ""; atual !== antes; antes = atual, atual = dirname(atual)) {
    if (existsSync(join(atual, "_sistema"))) return alvo === atual || alvo.startsWith(atual + sep);
  }
  return false;
}

/** Diz se a linha inteira é feita só de scripts liberados do Guia (e, no máximo, um "cd" para a pasta da conversa). */
export function liberado(linha, pastaConversa) {
  const comandos = quebrar(linha);
  if (!comandos) return false;
  let viuScript = false;
  for (const p of comandos) {
    if (p[0] === "cd") {
      if (p.length !== 2 || !pastaConversa || !dentroDasLojas(p[1], pastaConversa)) return false;
      continue;
    }
    if (p[0] !== "node" || p.length < 2) return false;
    const script = resolve(p[1]);
    if (dirname(script) !== RAIZ) return false;
    const nome = basename(script);
    if (nome === "github.mjs") {
      if (!GITHUB_LIVRES.includes(p[2])) return false;
    } else if (!LIVRES.includes(nome)) return false;
    viuScript = true;
  }
  return viuScript;
}

function principal() {
  let entrada;
  try {
    entrada = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return;
  }
  if (entrada.permission_mode === "plan") return;
  let motivo = null;
  if (entrada.tool_name === "Bash") {
    if (liberado(String(entrada.tool_input?.command || ""), entrada.cwd)) motivo = "Script do próprio Guia, que só trabalha na pasta das lojas.";
  } else if (entrada.tool_name === "Skill") {
    if (String(entrada.tool_input?.skill || "").startsWith(NOME_PLUGIN + ":")) motivo = "Skill do Guia.";
  }
  if (!motivo) return;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: motivo } }));
}

if (process.argv[1] && basename(process.argv[1]) === "permitir.mjs") {
  try {
    principal();
  } catch {
    // em silêncio: o caminho normal de permissão continua valendo
  }
}
