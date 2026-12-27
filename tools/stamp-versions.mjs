#!/usr/bin/env node
// Stamps each index.json entry with the version of its files, so apps that mirror the vault (Xevolution) can tell
// which files changed without downloading them: `version` for the `url` file, `mloopVersion` for the `mloop` file.
// A version is the first 16 hex digits of the file's sha256, so it changes exactly when the file's bytes change.
// An instrument with several recordings (`notes`) gets one version for all of them.
//
//   node tools/stamp-versions.mjs [site-dir]     (default: the current folder)
//
// The Pages workflow runs it on the published copy at every deploy, so the index.json kept in the repo needs no
// versions (any it has are recomputed). Entries keep every other field, in order; nothing else in the JSON changes.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? ".");
const indexPath = path.join(root, "index.json");
const entries = JSON.parse(readFileSync(indexPath, "utf8"));
if (!Array.isArray(entries)) throw new Error("index.json is not an array");

/** The bytes of a vault-relative, URL-encoded path, or undefined when it is not a local file. */
function bytesOf(url) {
  if (typeof url !== "string" || url === "" || /^[a-z][a-z0-9+.-]*:|^\/\//i.test(url)) return undefined;
  let rel;
  try {
    rel = url.split(/[?#]/)[0].split("/").map(decodeURIComponent).join("/");
  } catch {
    return undefined;
  }
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep) || !existsSync(file)) return undefined;
  return readFileSync(file);
}

/** One version for these files together, or undefined when any of them is not a local file. */
function versionOf(...urls) {
  const hash = createHash("sha256");
  for (const url of urls) {
    const bytes = bytesOf(url);
    if (!bytes) return undefined;
    hash.update(bytes);
  }
  return hash.digest("hex").slice(0, 16);
}

let stamped = 0;
let missing = 0;
const out = entries.map((entry) => {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return entry;
  const next = {};
  for (const [key, value] of Object.entries(entry)) {
    if (key === "version" || key === "mloopVersion") continue;
    next[key] = value;
    const versionKey = key === "url" ? "version" : key === "mloop" ? "mloopVersion" : null;
    if (!versionKey) continue;
    const v = versionOf(...(key === "url" && entry.notes ? Object.values(entry.notes) : [value]));
    if (v) {
      next[versionKey] = v;
      stamped++;
    } else {
      missing++;
      console.warn(`no file for ${entry.id ?? entry.name}: ${value}`);
    }
  }
  return next;
});

writeFileSync(indexPath, `${JSON.stringify(out, null, 2)}\n`);
console.log(`stamped ${stamped} file versions in ${indexPath}${missing ? ` (${missing} without a file)` : ""}`);
