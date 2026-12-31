import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import babel from "@babel/core";

// Vite pode compilar um componente ausente que só aparece ao salvar ou abrir um modal.
test("todos os componentes JSX têm uma definição ou importação no escopo", () => {
  const root = fileURLToPath(new URL("../src/", import.meta.url));
  const missing = [];
  for (const file of readdirSync(root, { recursive: true })) {
    if (!file.endsWith(".jsx")) continue;
    const tree = babel.parseSync(readFileSync(join(root, file), "utf8"), {
      parserOpts: { plugins: ["jsx"] },
    });
    babel.traverse(tree, {
      JSXOpeningElement({ node, scope }) {
        let element = node.name;
        while (element.type === "JSXMemberExpression") element = element.object;
        const name = element.name;
        if (/^[A-Z]/.test(name) && !scope.hasBinding(name)) {
          missing.push(`${file}:${node.loc.start.line} <${name}>`);
        }
      },
    });
  }
  assert.deepEqual(missing, []);
});
