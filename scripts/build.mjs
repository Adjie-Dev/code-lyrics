import * as esbuild from "esbuild";
import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = (p) => path.join(root, "src", p);
const dist = (p) => path.join(root, "dist", p);
const watch = process.argv.includes("--watch");

const shared = {
  bundle: true,
  format: "iife",
  target: ["chrome110"],
  loader: { ".css": "text" },
  legalComments: "none",
  logLevel: "info",
};

const builds = [
  { entryPoints: [src("spicetify/main.js")], outfile: dist("spicetify/code-lyrics.js") },
  { entryPoints: [src("chrome/content.js")], outfile: dist("chrome/content.js") },
  { entryPoints: [src("chrome/page-hook.js")], outfile: dist("chrome/page-hook.js") },
  { entryPoints: [src("chrome/background.js")], outfile: dist("chrome/background.js") },
  { entryPoints: [src("chrome/popup.js")], outfile: dist("chrome/popup.js") },
  { entryPoints: [path.join(root, "dev/preview.js")], outfile: dist("dev/preview.js") },
];

async function copyStatic() {
  await mkdir(dist("chrome"), { recursive: true });
  await mkdir(dist("dev"), { recursive: true });
  const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
  const manifest = JSON.parse(await readFile(src("chrome/manifest.json"), "utf8"));
  manifest.version = pkg.version;
  await writeFile(dist("chrome/manifest.json"), JSON.stringify(manifest, null, 2));
  await cp(src("chrome/popup.html"), dist("chrome/popup.html"));
  await cp(path.join(root, "dev/preview.html"), dist("dev/preview.html"));
}

await rm(dist(""), { recursive: true, force: true });
await copyStatic();

if (watch) {
  for (const b of builds) {
    const ctx = await esbuild.context({ ...shared, ...b });
    await ctx.watch();
  }
  console.log("watching src/ for changes");
} else {
  await Promise.all(builds.map((b) => esbuild.build({ ...shared, ...b })));
}
