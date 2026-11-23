#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function stableNormalize(value) {
  if (Array.isArray(value)) {
    return value.map(stableNormalize);
  }
  if (value && typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      out[key] = stableNormalize(value[key]);
    }
    return out;
  }
  return value;
}

function deepEqual(a, b) {
  return JSON.stringify(stableNormalize(a)) === JSON.stringify(stableNormalize(b));
}

export function analyzeRegistryDiff(baseRegistry, headRegistry) {
  const baseByLower = new Map();
  for (const [key, value] of Object.entries(baseRegistry)) {
    baseByLower.set(key.toLowerCase(), { key, value });
  }

  const headByLower = new Map();
  for (const [key, value] of Object.entries(headRegistry)) {
    headByLower.set(key.toLowerCase(), { key, value });
  }

  const added = [];
  const modified = [];
  const removed = [];

  for (const [lower, headEntry] of headByLower.entries()) {
    const baseEntry = baseByLower.get(lower);
    if (!baseEntry) {
      added.push(headEntry.key);
    } else if (baseEntry.key !== headEntry.key || !deepEqual(baseEntry.value, headEntry.value)) {
      modified.push(headEntry.key);
    }
  }

  for (const [lower, baseEntry] of baseByLower.entries()) {
    if (!headByLower.has(lower)) {
      removed.push(baseEntry.key);
    }
  }

  const validatePackages = [...added, ...modified];
  const additionOnly = added.length > 0 && modified.length === 0 && removed.length === 0;

  return {
    added,
    modified,
    removed,
    validatePackages,
    additionOnly,
  };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      args.json = true;
      continue;
    }
    if (!arg.startsWith("--")) {
      throw new Error(`Unexpected argument: ${arg}`);
    }
    const name = arg.slice(2);
    const value = argv[i + 1];
    if (value === undefined || value.startsWith("--")) {
      throw new Error(`Missing value for --${name}`);
    }
    args[name] = value;
    i += 1;
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv);
  if (!args["base-file"] || !args["head-file"]) {
    throw new Error("Both --base-file and --head-file are required.");
  }

  const baseJson = JSON.parse(fs.readFileSync(path.resolve(args["base-file"]), "utf8"));
  const headJson = JSON.parse(fs.readFileSync(path.resolve(args["head-file"]), "utf8"));
  const analysis = analyzeRegistryDiff(baseJson, headJson);

  if (args["github-output"]) {
    const lines = [
      `addition_only=${analysis.additionOnly}`,
      `package_count=${analysis.validatePackages.length}`,
      `packages_json=${JSON.stringify(analysis.validatePackages)}`,
    ];
    fs.appendFileSync(args["github-output"], `${lines.join("\n")}\n`, "utf8");
  }

  if (args.json || !args["github-output"]) {
    console.log(JSON.stringify(analysis, null, 2));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
