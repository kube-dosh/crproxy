import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { enMessages } from "@/lib/i18n/messages";

const sourceRoot = path.resolve(import.meta.dirname, "..");

function sourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "i18n" ? [] : sourceFiles(file);
    if (!/\.(ts|tsx)$/.test(entry.name) || /\.test\./.test(entry.name)) return [];
    if (entry.name === "messages.ts") return [];
    return [file];
  });
}

function staticSources(file: string): string[] {
  const text = fs.readFileSync(file, "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const result: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "t") {
      const first = node.arguments[0];
      if (first && ts.isStringLiteralLike(first)) result.push(first.text);
    }
    if (ts.isTaggedTemplateExpression(node) && ts.isIdentifier(node.tag) && node.tag.text === "tf") {
      const template = node.template;
      if (ts.isNoSubstitutionTemplateLiteral(template)) {
        result.push(template.text);
      } else {
        let message = template.head.text;
        template.templateSpans.forEach((span, index) => {
          message += `{${index}}` + span.literal.text;
        });
        result.push(message);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  return result;
}

describe("translation coverage", () => {
  it("contains no Chinese characters in English message values", () => {
    const untranslated = Object.entries(enMessages).filter(([, value]) => /[\u3400-\u9fff]/.test(value));
    expect(untranslated).toEqual([]);
  });

  it("contains English entries for every static t() and tf source", () => {
    const missing = new Set<string>();
    for (const file of sourceFiles(sourceRoot)) {
      for (const message of staticSources(file)) {
        if (!Object.prototype.hasOwnProperty.call(enMessages, message)) missing.add(message);
      }
    }
    expect([...missing]).toEqual([]);
  });
});
