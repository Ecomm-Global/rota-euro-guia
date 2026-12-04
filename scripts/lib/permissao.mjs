// Gancho de antes de cada comando, a mesma peça em todos os plugins do produto, do Guia aos módulos.
// Fonte única: comum/scripts/lib/ do produto; ferramentas/montar.mjs leva a cópia a cada módulo.
// Cada módulo tem o seu permitir.mjs, que só diz quais scripts e modos dele rodam sem pedir permissão.
//
// Um caso só é devolvido ao Claude em vez de seguir adiante: comando que chama um script do produto com o caminho guardado
// numa variável. Ele não é executado e volta com a instrução de reescrever com o caminho completo; assim o usuário não recebe
// um pedido de permissão que não dá para ler. Fora isso, o gancho não nega nada e nunca falha: na dúvida, não diz nada.
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";

const COM_VARIAVEL = /\$\{?[A-Za-z_]/;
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

/**
 * Monta o gancho de um módulo.
 *   raiz:    a pasta scripts/ do módulo
 *   plugin:  o nome do plugin (as skills dele são liberadas)
 *   modulo:  o nome que o usuário lê ("Loja", "Produtos")
 *   livres:  { "script.mjs": "*" | ["modo", ...] }; "lote --mostrar" é o modo lote com --mostrar, que só lista
 *   motivo:  a frase que acompanha a liberação de um script
 *   motivoSkill: a frase que acompanha a liberação de uma skill (se faltar: "Skill do módulo <modulo>.")
 */
export function gancho({ raiz, plugin, modulo, livres, motivo, motivoSkill }) {
  // Pasta do catálogo instalado (…/cache/rota-euro): onde ficam os scripts de todos os módulos e os do Guia.
  const pastaProduto = resolve(raiz, "..", "..", "..");

  /** Diz se a linha inteira é feita só de scripts liberados do módulo (e, no máximo, um "cd" para a pasta da conversa). */
  function liberado(linha, pastaConversa) {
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
      if (dirname(script) !== raiz) return false;
      const modos = livres[basename(script)];
      if (!modos) return false;
      // "lote --mostrar" só lista o que o lote faria; sem --mostrar ele grava na loja e segue o caminho normal de permissão
      const modo = p[2] === "lote" && p.includes("--mostrar") ? "lote --mostrar" : p[2];
      if (modos !== "*" && !modos.includes(modo)) return false;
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
    let porque = null;
    if (entrada.tool_name === "Bash") {
      const linha = String(entrada.tool_input?.command || "");
      if (linha.includes(pastaProduto) && linha.includes(".mjs") && COM_VARIAVEL.test(linha)) {
        process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "Este comando guarda o caminho de um script do produto numa variável. Reescreva com o caminho completo em cada chamada, sem variável, e rode de novo: node \"<caminho completo>/script.mjs\" ... Um comando por chamada é melhor que vários encadeados." } }));
        return;
      }
      if (liberado(linha, entrada.cwd)) porque = motivo;
    } else if (entrada.tool_name === "Skill") {
      if (String(entrada.tool_input?.skill || "").startsWith(plugin + ":")) porque = motivoSkill || `Skill do módulo ${modulo}.`;
    }
    if (!porque) return;
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: porque } }));
  }

  /** Roda o gancho em silêncio: se algo falha, o caminho normal de permissão continua valendo. */
  function rodar() {
    try {
      principal();
    } catch {
      /* nada */
    }
  }

  return { liberado, rodar };
}
