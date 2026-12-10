import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const appDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rootDirectory = resolve(appDirectory, "../..");

function exportedArray(sourceText, variableName, sourceName, errors) {
  const sourceFile = ts.createSourceFile(sourceName, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== variableName) continue;
      if (declaration.initializer && ts.isArrayLiteralExpression(declaration.initializer)) {
        return declaration.initializer.elements;
      }
      errors.push(`${variableName} must be a literal array so its contents can be checked.`);
      return [];
    }
  }
  errors.push(`Could not find ${variableName} in ${sourceName}.`);
  return [];
}

function objectFields(node) {
  if (!ts.isObjectLiteralExpression(node)) return null;
  const fields = {};
  for (const property of node.properties) {
    if (!ts.isPropertyAssignment(property)) continue;
    const key = ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ? property.name.text : null;
    if (key && ts.isStringLiteral(property.initializer)) fields[key] = property.initializer.text;
  }
  return fields;
}

function tableCells(line) {
  return line.split("|").slice(1, -1).map((cell) => cell.trim());
}

function sourceMapRows(markdown) {
  const lines = markdown.split(/\r?\n/);
  const headerIndex = lines.findIndex((line) => line.startsWith("|") && tableCells(line).includes("Prompt ID"));
  if (headerIndex < 0) return { headers: [], rows: [] };
  const headers = tableCells(lines[headerIndex]);
  const rows = [];
  for (const line of lines.slice(headerIndex + 1)) {
    if (!line.startsWith("|")) {
      if (rows.length > 0) break;
      continue;
    }
    const cells = tableCells(line);
    if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue;
    if (cells.length !== headers.length) {
      rows.push({ malformed: true, cells });
      continue;
    }
    rows.push(Object.fromEntries(headers.map((header, index) => [header, cells[index]])));
  }
  return { headers, rows };
}

function cleanCodeCell(value = "") {
  return value.trim().replace(/^`/, "").replace(/`$/, "");
}

function urlFromMarkdown(value = "") {
  return value.match(/\]\((https:\/\/[^)\s]+)\)/)?.[1] ?? null;
}

export function auditReflectionSourceConsistency({ reflectionSourceText, reviewMarkdown, catalog }) {
  const errors = [];
  const themeNodes = exportedArray(reflectionSourceText, "reflectionThemes", "reflections.ts", errors);
  const promptNodes = exportedArray(reflectionSourceText, "dailyReflections", "reflections.ts", errors);
  const themes = themeNodes.map((node) => objectFields(node)).filter(Boolean);
  const prompts = promptNodes.map((node) => objectFields(node)).filter(Boolean);
  const themeIds = new Set();
  for (const theme of themes) {
    if (!theme.id || !/^[a-z][a-z0-9-]*$/.test(theme.id)) errors.push(`Invalid reflection theme ID: ${theme.id ?? "(missing)"}.`);
    if (theme.id && themeIds.has(theme.id)) errors.push(`Duplicate reflection theme ID: ${theme.id}.`);
    if (theme.id) themeIds.add(theme.id);
  }

  const catalogTopicIds = new Set((catalog?.domains ?? []).flatMap((domain) =>
    (domain.topics ?? []).map((topic) => topic.topic_id),
  ));
  const promptIds = new Set();
  for (const prompt of prompts) {
    if (!prompt.id || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(prompt.id)) errors.push(`Invalid or missing prompt ID: ${prompt.id ?? "(missing)"}.`);
    if (prompt.id && promptIds.has(prompt.id)) errors.push(`Duplicate prompt ID: ${prompt.id}.`);
    if (prompt.id) promptIds.add(prompt.id);
    if (!themeIds.has(prompt.theme)) errors.push(`${prompt.id ?? "Prompt"} refers to unknown theme ${prompt.theme ?? "(missing)"}.`);
    if (!prompt.topicId || !catalogTopicIds.has(prompt.topicId)) errors.push(`${prompt.id ?? "Prompt"} refers to unknown catalog topic ${prompt.topicId ?? "(missing)"}.`);
    if (!prompt.sourceTitle?.trim()) errors.push(`${prompt.id ?? "Prompt"} is missing its source label.`);

    try {
      if (!prompt.sourceUrl || /\s/.test(prompt.sourceUrl)) throw new Error("URL is missing or contains whitespace");
      const url = new URL(prompt.sourceUrl);
      if (url.protocol !== "https:") throw new Error("only HTTPS links are accepted");
      if (url.username || url.password) throw new Error("URLs cannot contain embedded credentials");
      if (url.href !== prompt.sourceUrl) throw new Error("URL must use its canonical encoded form");
    } catch (error) {
      const detail = error instanceof Error ? error.message : "invalid URL";
      errors.push(`${prompt.id ?? "Prompt"} has an invalid source URL: ${detail}.`);
    }
  }

  const { headers, rows } = sourceMapRows(reviewMarkdown);
  const requiredHeaders = ["Theme ID", "Prompt ID", "Topic ID", "Source label shown in app", "Reading linked in the app"];
  for (const header of requiredHeaders) {
    if (!headers.includes(header)) errors.push(`Source review table is missing the “${header}” column.`);
  }
  const rowsById = new Map();
  for (const row of rows) {
    if (row.malformed) {
      errors.push("Source review table has a row with a different number of cells than its header.");
      continue;
    }
    const promptId = cleanCodeCell(row["Prompt ID"]);
    if (!promptId) {
      errors.push("Source review table has a row with no prompt ID.");
      continue;
    }
    if (rowsById.has(promptId)) {
      errors.push(`Duplicate source review row for ${promptId}.`);
      continue;
    }
    rowsById.set(promptId, row);
  }

  for (const prompt of prompts) {
    const row = rowsById.get(prompt.id);
    if (!row) {
      errors.push(`Source review table has no row for ${prompt.id}.`);
      continue;
    }
    if (cleanCodeCell(row["Theme ID"]) !== prompt.theme) errors.push(`${prompt.id} theme ID differs from the source review table.`);
    if (cleanCodeCell(row["Topic ID"]) !== prompt.topicId) errors.push(`${prompt.id} topic ID differs from the source review table.`);
    if (row["Source label shown in app"] !== prompt.sourceTitle) errors.push(`${prompt.id} source label differs from the source review table.`);
    if (urlFromMarkdown(row["Reading linked in the app"]) !== prompt.sourceUrl) errors.push(`${prompt.id} source URL differs from the source review table.`);
  }
  for (const promptId of rowsById.keys()) {
    if (!promptIds.has(promptId)) errors.push(`Source review table contains unknown prompt ${promptId}.`);
  }

  return { promptCount: prompts.length, topicCount: catalogTopicIds.size, errors };
}

async function main() {
  const [reflectionSourceText, reviewMarkdown, catalogText] = await Promise.all([
    readFile(resolve(appDirectory, "src/data/reflections.ts"), "utf8"),
    readFile(resolve(rootDirectory, "docs/mobile/REFLECTION_CONTENT_REVIEW.md"), "utf8"),
    readFile(resolve(appDirectory, "src/data/generated/catalog.json"), "utf8"),
  ]);
  const result = auditReflectionSourceConsistency({
    reflectionSourceText,
    reviewMarkdown,
    catalog: JSON.parse(catalogText),
  });
  if (result.errors.length > 0) {
    console.error("Reflection source consistency check failed:");
    for (const error of result.errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Checked ${result.promptCount} prompts against ${result.topicCount} catalog topics and their source-review rows.`);
  console.log("This check validates identifiers and link format only; it does not check link reachability, source claims, or Jain editorial approval.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Unable to check reflection source data.");
    process.exitCode = 1;
  });
}
