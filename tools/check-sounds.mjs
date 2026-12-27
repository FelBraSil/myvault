#!/usr/bin/env node
// Checks the instruments and sound effects before the vault is published: every one is CC0, names its author and points
// at files that exist, and no file is left out of index.json. Stops the publish when something is wrong.
//
//   node tools/check-sounds.mjs [vault-dir]     (default: the current folder)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? ".");
const entries = JSON.parse(readFileSync(path.join(root, "index.json"), "utf8"));
const problems = [];
const listed = new Set();
const ids = new Set();

/** The TITLE, ARTIST, LICENSE... written inside an Ogg Vorbis file. */
function tagsOf(file) {
  const b = readFileSync(file);
  let at = b.indexOf("\x03vorbis", 0, "latin1");
  if (b.toString("latin1", 0, 4) !== "OggS" || at < 0) return null;
  const text = () => {
    const n = b.readUInt32LE(at);
    at += 4;
    const s = b.toString("utf8", at, at + n);
    at += n;
    return s;
  };
  at += 7;
  text(); // the encoder's name
  const count = b.readUInt32LE(at);
  at += 4;
  return Object.fromEntries(Array.from({ length: count }, text).map((t) => [t.slice(0, t.indexOf("=")).toUpperCase(), t.slice(t.indexOf("=") + 1)]));
}

for (const e of entries) {
  if (ids.has(e.id)) problems.push(`${e.id}: used twice`);
  ids.add(e.id);
  if (e.type !== "instrument" && e.type !== "sfx") continue;
  const say = (t) => problems.push(`${e.id}: ${t}`);
  if (!e.name) say("no name");
  if (!e.author) say("no author");
  if (e.license !== "CC0-1.0") say(`licence is ${e.license}, and this vault is CC0 only`);
  if (e.type === "sfx" && !e.category) say("no category");
  if (e.type === "instrument" && e.format !== "soundfont" && !Object.keys(e.notes ?? {}).length) say("no notes");
  const folder = e.type === "sfx" ? `sfx/${e.category}/` : "instruments/";
  for (const url of new Set([e.url, e.preview, ...Object.values(e.notes ?? {})].filter(Boolean))) {
    const rel = url.split("/").map(decodeURIComponent).join("/");
    listed.add(rel);
    if (!rel.startsWith(folder)) say(`${rel} should be in ${folder}`);
    if (!existsSync(path.join(root, rel))) {
      say(`${rel} is missing`);
      continue;
    }
    if (!rel.endsWith(".ogg")) continue;
    const tags = tagsOf(path.join(root, rel));
    if (!tags?.ARTIST) say(`${rel} does not name its author inside the file`);
    if (!tags?.LICENSE?.includes("publicdomain/zero/1.0")) say(`${rel} does not say CC0 inside the file`);
  }
}
const walk = (d) => (existsSync(path.join(root, d)) ? readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((f) => (f.name.startsWith(".") ? [] : f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`])) : []);
for (const f of [...walk("instruments"), ...walk("sfx")]) if (!listed.has(f)) problems.push(`${f}: not in index.json`);

for (const p of problems) console.error(`PROBLEM: ${p}`);
const count = (t) => entries.filter((e) => e.type === t).length;
console.log(problems.length ? `${problems.length} problems` : `${count("instrument")} instruments and ${count("sfx")} sound effects, ${listed.size} files: all CC0, with their authors`);
process.exit(problems.length ? 1 : 0);
