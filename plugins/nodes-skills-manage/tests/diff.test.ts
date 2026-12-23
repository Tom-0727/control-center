import { test } from "node:test";
import assert from "node:assert/strict";
import { parseUnifiedDiff } from "../client/diff.ts";

test("parseUnifiedDiff strips file headers and tracks line numbers and counts", () => {
  const diff = [
    "--- 旧/SKILL.md",
    "+++ 新/SKILL.md",
    "@@ -1,3 +1,4 @@",
    " line 1",
    "-old line 2",
    "+new line 2",
    "+added line 3",
    " line 3",
    "",
  ].join("\n");

  const parsed = parseUnifiedDiff(diff);
  assert.equal(parsed.additions, 2);
  assert.equal(parsed.deletions, 1);
  assert.deepEqual(parsed.lines, [
    {kind: "context", oldLine: 1, newLine: 1, text: "line 1"},
    {kind: "remove", oldLine: 2, text: "old line 2"},
    {kind: "add", newLine: 2, text: "new line 2"},
    {kind: "add", newLine: 3, text: "added line 3"},
    {kind: "context", oldLine: 3, newLine: 4, text: "line 3"},
  ]);
});

test("parseUnifiedDiff emits readable hunk separators for mid-file hunks and handles binary notices", () => {
  const midFile = [
    "--- 旧/a.txt",
    "+++ 新/a.txt",
    "@@ -10,2 +10,2 @@ section",
    "-before",
    "+after",
  ].join("\n");

  const parsed = parseUnifiedDiff(midFile);
  assert.equal(parsed.lines[0]?.kind, "hunk");
  assert.deepEqual(parsed.lines[0], {kind: "hunk", header: "第 10 行 · section"});

  const binary = parseUnifiedDiff("二进制文件内容发生变化");
  assert.equal(binary.additions, 0);
  assert.equal(binary.deletions, 0);
  assert.deepEqual(binary.lines, [{kind: "meta", text: "二进制文件内容发生变化"}]);
});
