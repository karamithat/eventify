// Compare public npm package metadata after Vercel's npm install.
const { execFileSync } = require("node:child_process");
const previous = JSON.parse(execFileSync("git", ["show","HEAD:package-lock.json"], {encoding:"utf8"})).packages;
const current = require("../package-lock.json").packages;
for (const [path, entry] of Object.entries(current)) {
  if (!entry.resolved?.startsWith("https://registry.npmjs.org/")) continue;
  if (entry.version !== previous[path]?.version || entry.integrity !== previous[path]?.integrity)
    console.log("npm-entry " + JSON.stringify([path,entry]));
}
console.log("npm-removed " + JSON.stringify(Object.keys(previous).filter(p => !current[p])));
