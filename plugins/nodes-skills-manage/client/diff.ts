export type DiffLine =
  | {kind: "hunk"; header: string}
  | {kind: "add"; newLine: number | null; text: string}
  | {kind: "remove"; oldLine: number | null; text: string}
  | {kind: "context"; oldLine: number | null; newLine: number | null; text: string}
  | {kind: "meta"; text: string};

export interface ParsedDiff {
  lines: DiffLine[];
  additions: number;
  deletions: number;
}

const hunkPattern = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/;

export function parseUnifiedDiff(diff: string): ParsedDiff {
  const rawLines = diff.replace(/\r\n/g, "\n").split("\n");
  if (rawLines.length > 0 && rawLines[rawLines.length - 1] === "") rawLines.pop();

  const lines: DiffLine[] = [];
  let additions = 0;
  let deletions = 0;
  let oldLine: number | null = null;
  let newLine: number | null = null;
  let inHunk = false;

  for (const raw of rawLines) {
    if (!inHunk && (raw.startsWith("--- ") || raw.startsWith("+++ "))) continue;

    const hunk = hunkPattern.exec(raw);
    if (hunk) {
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      inHunk = true;
      const context = hunk[3].trim();
      if (lines.length > 0 || oldLine > 1 || newLine > 1) {
        const location = newLine > 0 ? `第 ${newLine} 行` : `原第 ${oldLine} 行`;
        lines.push({kind: "hunk", header: context ? `${location} · ${context}` : location});
      }
      continue;
    }

    if (inHunk) {
      if (raw.startsWith("+")) {
        additions += 1;
        lines.push({kind: "add", newLine, text: raw.slice(1)});
        if (newLine !== null) newLine += 1;
        continue;
      }
      if (raw.startsWith("-")) {
        deletions += 1;
        lines.push({kind: "remove", oldLine, text: raw.slice(1)});
        if (oldLine !== null) oldLine += 1;
        continue;
      }
      if (raw.startsWith(" ")) {
        lines.push({kind: "context", oldLine, newLine, text: raw.slice(1)});
        if (oldLine !== null) oldLine += 1;
        if (newLine !== null) newLine += 1;
        continue;
      }
      if (raw.startsWith("\\")) continue;
    }

    if (raw.length > 0) lines.push({kind: "meta", text: raw});
  }

  return {lines, additions, deletions};
}
