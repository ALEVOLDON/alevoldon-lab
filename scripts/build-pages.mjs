#!/usr/bin/env node
/**
 * Static GitHub Pages build: SPA + prerender, then 404.html + .nojekyll.
 * Does not run db:migrate — Pages has no database.
 */
import { spawn } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isMainModule } from "./with-app-env.mjs";
import { resolvePagesBase } from "./pages-base.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const CANDIDATES = ["dist/client", "dist", ".output/public"];

export function findStaticOut(projectRoot = root) {
  for (const rel of CANDIDATES) {
    const dir = join(projectRoot, rel);
    if (existsSync(join(dir, "index.html")) || existsSync(join(dir, "_shell.html"))) {
      return dir;
    }
  }
  return null;
}

export function writePagesManifest(outDir, basePath) {
  const dir = join(outDir, "__grok");
  mkdirSync(dir, { recursive: true });
  const iconPng = join(dir, "icon-180.png");
  if (!existsSync(iconPng)) {
    const og = join(outDir, "og.jpg");
    if (existsSync(og)) copyFileSync(og, iconPng);
  }
  const base = basePath.endsWith("/") ? basePath : `${basePath}/`;
  writeFileSync(
    join(dir, "manifest.webmanifest"),
    JSON.stringify(
      {
        name: "ALEVOLDON",
        short_name: "ALEVOLDON",
        id: base,
        start_url: base,
        scope: base,
        display: "standalone",
        background_color: "#05060e",
        theme_color: "#05060e",
        icons: [
          {
            src: `${base}__grok/icon-180.png`,
            sizes: "180x180",
            type: "image/png",
          },
        ],
      },
      null,
      2,
    ),
  );
}

export function preparePagesOutput(outDir, stagedDir, basePath = "/") {
  const index = join(outDir, "index.html");
  const shell = join(outDir, "_shell.html");
  if (!existsSync(index) && existsSync(shell)) {
    copyFileSync(shell, index);
  }
  const fallback = existsSync(index) ? index : shell;
  if (!existsSync(fallback)) {
    throw new Error(`[pages] no index.html or _shell.html in ${outDir}`);
  }
  copyFileSync(fallback, join(outDir, "404.html"));
  writeFileSync(join(outDir, ".nojekyll"), "");
  writePagesManifest(outDir, basePath);

  rmSync(stagedDir, { recursive: true, force: true });
  mkdirSync(dirname(stagedDir), { recursive: true });
  cpSync(outDir, stagedDir, { recursive: true });
  return stagedDir;
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: "inherit",
      env: process.env,
      shell: process.platform === "win32",
    });
    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (signal) {
        reject(new Error(`${command} ${args.join(" ")} killed by ${signal}`));
        return;
      }
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited ${code}`));
    });
  });
}

async function main() {
  process.env.GITHUB_PAGES ??= "1";
  await run("node", ["scripts/with-app-env.mjs", "vite", "build"]);
  const out = findStaticOut(root);
  if (!out) {
    throw new Error(
      "[pages] static HTML not found (looked in dist/client, dist, .output/public)",
    );
  }
  const staged = preparePagesOutput(out, join(root, "pages-dist"), resolvePagesBase());
  console.log(`[pages] staged ${staged}`);
}

if (isMainModule(import.meta.url)) {
  main().catch((err) => {
    console.error(err?.message || err);
    process.exit(1);
  });
}
