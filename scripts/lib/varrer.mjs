// Guia: procura o que parece segredo em arquivos de texto. Nunca devolve o valor, só o arquivo e o tipo.
import { readFileSync, statSync } from "node:fs";

const PADROES = [
  ["token de acesso da Shopify", /shp(at|ca|ss|pa)_[A-Za-z0-9]{20,}/],
  ["token do GitHub", /(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ["token da Meta", /EAA[A-Za-z0-9]{60,}/],
  ["chave de API", /sk-(ant|proj)-[A-Za-z0-9_-]{20,}/],
  ["chave da AWS", /AKIA[0-9A-Z]{16}/],
  ["token do Slack", /xox[bp]-[A-Za-z0-9-]{10,}/],
  ["chave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["senha ou chave escrita no arquivo", /(api[_-]?key|secret|senha|password|passwort|token)\s*[:=]\s*['"][A-Za-z0-9_\-/+]{16,}['"]/i],
];

const SO_NOME = [/(^|\/)\.env(\..+)?$/, /(^|\/)\.dev\.vars$/, /\.pem$/, /(^|\/)id_(rsa|ed25519)$/];

/** Recebe caminhos de arquivo. Devolve [{ arquivo, tipo }]. */
export function varrer(arquivos) {
  const achados = [];
  for (const arquivo of arquivos) {
    if (/(^|\/)\.env\.example$/.test(arquivo)) continue;
    if (SO_NOME.some((r) => r.test(arquivo))) {
      achados.push({ arquivo, tipo: "arquivo de segredos" });
      continue;
    }
    let texto = "";
    try {
      if (statSync(arquivo).size > 1024 * 1024) continue;
      const bruto = readFileSync(arquivo);
      if (bruto.subarray(0, 4096).includes(0)) continue; // binário
      texto = bruto.toString("utf8");
    } catch {
      continue;
    }
    for (const [tipo, padrao] of PADROES) {
      if (padrao.test(texto)) {
        achados.push({ arquivo, tipo });
        break;
      }
    }
  }
  return achados;
}
