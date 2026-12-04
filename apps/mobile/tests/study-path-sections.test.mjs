import assert from "node:assert/strict";
import test from "node:test";
import { splitStudyPaths } from "../src/components/study-path-sections.mjs";

test("study home separates one starting path from the remaining choices in source order", () => {
  const paths = [{ id: "first" }, { id: "second" }, { id: "third" }];
  const sections = splitStudyPaths(paths);
  assert.equal(sections.firstPath, paths[0]);
  assert.deepEqual(sections.morePaths, paths.slice(1));
  assert.deepEqual(paths.map(({ id }) => id), ["first", "second", "third"]);
});

test("study home handles a single path and an empty path list", () => {
  const onlyPath = { id: "only" };
  assert.deepEqual(splitStudyPaths([onlyPath]), { firstPath: onlyPath, morePaths: [] });
  assert.deepEqual(splitStudyPaths([]), { firstPath: null, morePaths: [] });
  assert.deepEqual(splitStudyPaths(undefined), { firstPath: null, morePaths: [] });
});
