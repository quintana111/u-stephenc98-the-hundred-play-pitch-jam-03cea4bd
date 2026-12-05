import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

// The locked entry: four lines, one trailing newline. Do not edit.
const LINES = [
  "Name: Bury Me Twice",
  "Hook: You dig up your own grave goods — every artifact you find was buried by a previous you, who meant well and lied on the labels.",
  "Core loop: In the first 30 seconds you grab a shovel, read the faded map your last self left, and dig your first square before sunset ends the dig.",
  "Why replay: Every run the site jumps a century — flooded temple, crashed airship, mall food court — your last self's lies change what's buried, and the tools you bury at the end become your next run's starting kit.",
];

const ENTRY = LINES.join("\n") + "\n";

// Table-driven destination scan: first candidate that yields a
// non-empty value wins. `mode` decides how its value turns into a
// file path — "dir" appends entry.txt, "file" is used as-is, and
// "auto" appends entry.txt only when the value already exists as a
// directory on disk.
type DestinationRule = {
  fetch: () => string | undefined;
  mode: "dir" | "file" | "auto";
};

const RULES: DestinationRule[] = [
  { fetch: () => process.env.MAKEFUN_OUTPUT_DIR, mode: "dir" },
  { fetch: () => process.env.OUTPUT_PATH, mode: "file" },
  { fetch: () => process.argv[2], mode: "auto" },
];

function pickDestination(): string {
  for (const rule of RULES) {
    const raw = rule.fetch();
    if (raw === undefined || raw === "") {
      continue;
    }
    switch (rule.mode) {
      case "dir":
        return path.resolve(raw, "entry.txt");
      case "file":
        return path.resolve(raw);
      case "auto": {
        let isExistingDir = false;
        try {
          isExistingDir = existsSync(raw) && statSync(raw).isDirectory();
        } catch {
          isExistingDir = false;
        }
        return isExistingDir
          ? path.resolve(raw, "entry.txt")
          : path.resolve(raw);
      }
    }
  }
  return path.resolve("/output/entry.txt");
}

const target = pickDestination();
mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, ENTRY, "utf8");
