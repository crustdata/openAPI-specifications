#!/usr/bin/env node
/**
 * Checks the things a generic linter does not, so the spec stays usable for client
 * generation, docs and agents. Code samples are optional; any that are present must compile.
 * Runs before `redocly lint` (see `npm run validate`).
 *
 *   node scripts/validate.js crustdata-openapi-spec.yaml
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const yaml = require("js-yaml");

const file = process.argv[2] || "crustdata-openapi-spec.yaml";
const spec = yaml.load(fs.readFileSync(file, "utf8"), { schema: yaml.CORE_SCHEMA });
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);

if (!/^3\.[01]\./.test(String(spec.openapi))) err(`openapi is ${spec.openapi}, expected 3.0.x or 3.1.x`);
for (const k of ["title", "version", "description"]) if (!spec.info?.[k]) err(`info.${k} missing`);
if (!spec.servers?.length) err("servers missing");
if (!spec.security?.length) err("top-level security missing");

const resolve = (o) => {
  while (o && o.$ref) o = o.$ref.split("/").slice(1).reduce((a, k) => a?.[k], spec);
  return o;
};

// every $ref resolves
const text = JSON.stringify(spec);
for (const m of new Set(text.match(/"#\/components\/[^"]+"/g)))
  if (!resolve({ $ref: JSON.parse(m) })) err(`unresolved $ref ${m}`);

const tagNames = new Set((spec.tags || []).map((t) => t.name));
for (const t of spec.tags || []) if (!t.description) err(`tag "${t.name}" has no description`);

const ids = new Map();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "crustdata-spec-"));
const py = [];
const js = [];
let ops = 0;
for (const [p, item] of Object.entries(spec.paths)) {
  for (const [verb, op] of Object.entries(item)) {
    if (!["get", "post", "put", "patch", "delete"].includes(verb)) continue;
    ops++;
    const where = `${verb.toUpperCase()} ${p}`;
    for (const k of ["operationId", "summary", "description", "responses"]) if (!op[k]) err(`${where}: ${k} missing`);
    if (ids.has(op.operationId)) err(`${where}: operationId ${op.operationId} also used by ${ids.get(op.operationId)}`);
    ids.set(op.operationId, where);
    if (!op.tags?.length) err(`${where}: no tag`);
    for (const t of op.tags || []) if (!tagNames.has(t)) err(`${where}: tag "${t}" is not declared in top-level tags`);

    const params = [...(item.parameters || []), ...(op.parameters || [])].map(resolve);
    const versionOptional = /`x-api-version` header is not required/.test(op.description || "");
    if (!versionOptional && !params.some((x) => x.in === "header" && x.name === "x-api-version")) err(`${where}: no x-api-version header parameter`);
    for (const n of p.match(/\{(\w+)\}/g) || [])
      if (!params.some((x) => x.in === "path" && x.name === n.slice(1, -1))) err(`${where}: path parameter ${n} not declared`);
    for (const x of params.filter((x) => x.in === "path")) if (!p.includes(`{${x.name}}`)) err(`${where}: path parameter ${x.name} not in the path`);

    if (!Object.keys(op.responses || {}).some((c) => c.startsWith("2"))) err(`${where}: no 2xx response`);
    if (verb === "post" && op.requestBody) {
      const media = op.requestBody.content?.["application/json"];
      if (!media) err(`${where}: request body is not application/json`);
      else if (!media.example && !Object.keys(media.examples || {}).length) warnings.push(`${where}: no request example`);
    }

    const samples = op["x-codeSamples"] || [];
    for (const s of samples) {
      if (s.lang === "python") py.push([where, s.source]);
      if (s.lang === "javascript") js.push([where, s.source]);
      if (s.lang === "bash") {
        const m = s.source.match(/--data '([\s\S]*)'\s*$/);
        if (m) {
          try {
            JSON.parse(m[1].replace(/'\\''/g, "'"));
          } catch (e) {
            err(`${where}: curl --data is not valid JSON (${e.message})`);
          }
        }
      }
    }
  }
}

// the code samples must at least compile
py.forEach(([where, src], i) => {
  const f = path.join(tmp, `s${i}.py`);
  fs.writeFileSync(f, src);
  try {
    execFileSync("python3", ["-I", "-m", "py_compile", f], { stdio: "pipe" });
  } catch (e) {
    err(`${where}: Python sample does not compile: ${String(e.stderr).trim().split("\n").pop()}`);
  }
});
js.forEach(([where, src], i) => {
  const f = path.join(tmp, `s${i}.mjs`);
  fs.writeFileSync(f, src);
  try {
    execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
  } catch (e) {
    err(`${where}: JavaScript sample does not parse: ${String(e.stderr).trim().split("\n")[0]}`);
  }
});
fs.rmSync(tmp, { recursive: true, force: true });

for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
console.log(`${file}: ${ops} operations, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
