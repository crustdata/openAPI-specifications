#!/usr/bin/env node
/**
 * Writes crustdata-openapi-spec.json from crustdata-openapi-spec.yaml.
 *
 * The YAML file is the source: Crustdata's combined OpenAPI spec.
 * Don't edit it by hand. Replace it with the new published file, then run `npm run build`.
 *
 *   node scripts/build.js
 */
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "crustdata-openapi-spec.yaml");
const OUT = path.join(ROOT, "crustdata-openapi-spec.json");

// CORE_SCHEMA keeps unquoted dates such as `version: 2025-11-01` as strings.
const spec = yaml.load(fs.readFileSync(SRC, "utf8"), { schema: yaml.CORE_SCHEMA });
fs.writeFileSync(OUT, JSON.stringify(spec, null, 2) + "\n");

let ops = 0;
for (const item of Object.values(spec.paths))
  for (const verb of Object.keys(item)) if (["get", "post", "put", "patch", "delete"].includes(verb)) ops++;
console.log(`wrote ${path.basename(OUT)}: OpenAPI ${spec.openapi}, version ${spec.info.version}, ${ops} operations`);
