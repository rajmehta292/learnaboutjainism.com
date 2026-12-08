import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import ts from "typescript";
import { MIN_TOUCH_TARGET_SIZE } from "../src/components/touch-target.mjs";

const mobileRoot = path.resolve(import.meta.dirname, "..");
const sourceRoot = path.join(mobileRoot, "src");
const allowedRoles = new Set(["button", "link", "checkbox", "radio"]);
const headingStyles = new Set(["title", "sectionTitle", "subhead", "questionHeading", "actionsTitle"]);

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(entryPath);
    return entry.isFile() && entry.name.endsWith(".tsx") ? [entryPath] : [];
  }));
  return nested.flat();
}

async function readSource(file) {
  return readFile(file, "utf8");
}

function parseTsx(file, source) {
  return ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

function jsxAttributes(element) {
  return element.openingElement.attributes.properties.filter(ts.isJsxAttribute);
}

function attribute(element, name) {
  return jsxAttributes(element).find((item) => item.name.getText(element.getSourceFile()) === name);
}

function staticString(attributeNode) {
  const initializer = attributeNode?.initializer;
  return initializer && ts.isStringLiteral(initializer) ? initializer.text : undefined;
}

function tagName(element) {
  return ts.isIdentifier(element.openingElement.tagName)
    ? element.openingElement.tagName.text
    : element.openingElement.tagName.getText(element.getSourceFile());
}

function jsxElements(sourceFile) {
  const elements = [];
  function visit(node) {
    if (ts.isJsxElement(node)) elements.push(node);
    if (ts.isJsxSelfClosingElement(node)) elements.push({
      openingElement: node,
      parent: node.parent,
      getSourceFile: () => sourceFile,
    });
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return elements;
}

function styleSheetObject(sourceFile) {
  let result;
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(sourceFile) === "StyleSheet.create") {
      const [argument] = node.arguments;
      if (argument && ts.isObjectLiteralExpression(argument)) result = argument;
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return result;
}

function objectProperty(object, name, sourceFile) {
  return object?.properties.find((property) => {
    if (!ts.isPropertyAssignment(property)) return false;
    const key = property.name;
    const keyName = ts.isIdentifier(key) || ts.isStringLiteral(key) ? key.text : key.getText(sourceFile);
    return keyName === name;
  });
}

function numericStyleProperty(style, propertyName, sourceFile) {
  if (!style || !ts.isObjectLiteralExpression(style.initializer)) return undefined;
  const item = objectProperty(style.initializer, propertyName, sourceFile);
  if (!item || !ts.isPropertyAssignment(item)) return undefined;
  if (ts.isNumericLiteral(item.initializer)) return Number(item.initializer.text);
  return item.initializer.getText(sourceFile) === "MIN_TOUCH_TARGET_SIZE" ? MIN_TOUCH_TARGET_SIZE : undefined;
}

test("custom interactive controls expose a role and navigation controls use link semantics", async () => {
  const files = [
    ...await filesUnder(path.join(sourceRoot, "app")),
    ...await filesUnder(path.join(sourceRoot, "components")),
  ];

  for (const file of files) {
    const source = await readSource(file);
    const sourceFile = parseTsx(file, source);
    for (const element of jsxElements(sourceFile)) {
      const name = tagName(element);
      if (name === "Pressable") {
        const role = staticString(attribute(element, "accessibilityRole"));
        assert.ok(role && allowedRoles.has(role), `${path.relative(mobileRoot, file)}: every Pressable needs a supported role`);
        if (ts.isJsxElement(element.parent) && tagName(element.parent) === "Link" && attribute(element.parent, "asChild")) {
          assert.equal(role, "link", `${path.relative(mobileRoot, file)}: a Pressable inside Link must be announced as a link`);
        }
      }
      if (name === "TextInput" || name === "Switch") {
        const label = staticString(attribute(element, "accessibilityLabel"));
        assert.ok(label?.trim(), `${path.relative(mobileRoot, file)}: ${name} needs an accessibility label`);
      }
      for (const prop of jsxAttributes(element)) {
        if (prop.name.getText(sourceFile) === "allowFontScaling") {
          const value = prop.initializer && ts.isJsxExpression(prop.initializer)
            ? prop.initializer.expression?.getText(sourceFile)
            : staticString(prop);
          assert.notEqual(value, "false", `${path.relative(mobileRoot, file)}: leave system text scaling enabled`);
        }
      }
    }
  }
});

test("main screen and section titles can be found as screen-reader headings", async () => {
  const files = [
    ...await filesUnder(path.join(sourceRoot, "app")),
    ...await filesUnder(path.join(sourceRoot, "components")),
  ];

  for (const file of files) {
    const sourceFile = parseTsx(file, await readSource(file));
    for (const element of jsxElements(sourceFile)) {
      if (tagName(element) !== "Text") continue;
      const style = attribute(element, "style")?.initializer;
      if (!style) continue;
      const styles = [...style.getText(sourceFile).matchAll(/styles\.([A-Za-z0-9_]+)/g)].map((match) => match[1]);
      if (path.basename(file) === "TopicRow.tsx") continue;
      if (!styles.some((name) => headingStyles.has(name))) continue;
      assert.equal(
        staticString(attribute(element, "accessibilityRole")),
        "header",
        `${path.relative(mobileRoot, file)}: heading styles need the header role`,
      );
    }
  }
});

test("custom controls meet the shared 48-unit touch target", async () => {
  assert.equal(MIN_TOUCH_TARGET_SIZE, 48);
  const expectedTargets = {
    "src/app/(tabs)/index.tsx": { dailyAction: ["minHeight"], preferenceAction: ["minHeight"], primaryButton: ["minHeight"] },
    "src/app/(tabs)/library.tsx": { clearSearch: ["width", "height"] },
    "src/app/(tabs)/saved.tsx": { retryButton: ["minHeight"], helpButton: ["minHeight"], secondaryButton: ["minHeight"] },
    "src/app/(tabs)/reflect.tsx": { sourceLink: ["minHeight"], topicLink: ["minHeight"], recoveryButton: ["minHeight"], recoveryHelpLink: ["minHeight"], timeAdjust: ["minHeight"], dayChoice: ["minHeight"], practiceInput: ["minHeight"] },
    "src/app/(tabs)/about.tsx": { link: ["minHeight"] },
    "src/app/(tabs)/journal/index.tsx": { primaryButton: ["minHeight"], outlineButton: ["minHeight"], backButton: ["minHeight"], filterChip: ["minHeight"], clearSearch: ["minHeight"], monthCard: ["minHeight"], yearCard: ["minHeight"], deleteAllButton: ["minHeight"] },
    "src/app/(tabs)/journal/new.tsx": { backButton: ["minHeight"], addQuestionButton: ["minHeight"], removeQuestionButton: ["minHeight"], categoryChoice: ["minHeight"], saveButton: ["minHeight"] },
    "src/app/(tabs)/journal/[entryId].tsx": { backButton: ["minHeight"], smallButton: ["minHeight"], addQuestionButton: ["minHeight"], categoryChoice: ["minHeight"], primaryButton: ["minHeight"], outlineButton: ["minHeight"], deleteButton: ["minHeight"] },
    "src/app/path/[pathId].tsx": { back: ["minHeight"], recoveryLink: ["minHeight"] },
    "src/app/topic/[topicId].tsx": { back: ["minHeight"], actionButton: ["minHeight"], retryButton: ["minHeight"], sourceLink: ["minHeight"], aboutLink: ["minHeight"] },
    "src/app/+not-found.tsx": { link: ["minHeight"] },
  };

  for (const [relativeFile, targets] of Object.entries(expectedTargets)) {
    const file = path.join(mobileRoot, relativeFile);
    const sourceFile = parseTsx(file, await readSource(file));
    const styles = styleSheetObject(sourceFile);
    assert.ok(styles, `${relativeFile}: expected a StyleSheet.create block`);
    for (const [styleName, dimensions] of Object.entries(targets)) {
      const style = objectProperty(styles, styleName, sourceFile);
      assert.ok(style, `${relativeFile}: missing audited style ${styleName}`);
      for (const dimension of dimensions) {
        const size = numericStyleProperty(style, dimension, sourceFile);
        assert.ok(size >= MIN_TOUCH_TARGET_SIZE, `${relativeFile}: ${styleName}.${dimension} must be at least 48 logical units`);
      }
    }
  }
});
