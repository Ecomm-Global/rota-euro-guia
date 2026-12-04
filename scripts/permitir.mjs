// Guia: gancho de antes de cada comando. Libera, sem pedir permissão, só as skills e os scripts do próprio Guia
// que trabalham dentro da pasta das lojas. Todo o resto segue o caminho normal de permissão do Claude Code.
// A mecânica é a de lib/permissao.mjs, comum a todos os plugins do produto (fonte em comum/scripts/lib/).
//
// Fica de fora, de propósito, o que sai do computador ou mexe no que está instalado:
//   github.mjs criar   (cria repositório na conta do usuário)
//   atualizar.mjs      (troca a versão dos plugins)
//   ferramenta.mjs     (instala programa)
// Para esses, o aplicativo pede a permissão como sempre.
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gancho, quebrar } from "./lib/permissao.mjs";

const g = gancho({
  raiz: resolve(dirname(fileURLToPath(import.meta.url))),
  plugin: "guia",
  modulo: "Guia",
  motivo: "Script do próprio Guia, que só trabalha na pasta das lojas.",
  motivoSkill: "Skill do Guia.",
  // script -> modos liberados ("*" = todos)
  livres: {
    "conferir.mjs": "*",
    "coleta.mjs": "*",
    "trilha.mjs": "*",
    "loja.mjs": "*",
    "painel.mjs": "*",
    "registro.mjs": "*",
    "instalar.mjs": "*",
    "github.mjs": ["situacao", "guardar"],
  },
});

export { quebrar };
export const liberado = g.liberado;

if (process.argv[1] && basename(process.argv[1]) === "permitir.mjs") g.rodar();
