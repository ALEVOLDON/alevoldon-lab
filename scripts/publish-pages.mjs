#!/usr/bin/env node
/**
 * Push pages-dist/ to the gh-pages branch (the live GitHub Pages source).
 */
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { isMainModule } from "./with-app-env.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const REMOTE = "https://github.com/ALEVOLDON/alevoldon-lab.git";

function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: "inherit",
      env: { ...process.env, GITHUB_TOKEN: undefined, GH_TOKEN: undefined },
      shell: process.platform === "win32",
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited ${code}`));
    });
  });
}

async function main() {
  const src = join(root, "pages-dist");
  if (!existsSync(join(src, "index.html"))) {
    throw new Error("pages-dist/index.html missing — run npm run build:pages first");
  }
  const dir = mkdtempSync(join(tmpdir(), "alevoldon-pages-"));
  try {
    cpSync(src, dir, { recursive: true });
    writeFileSync(join(dir, ".nojekyll"), "");
    await run("git", ["init", "-b", "gh-pages"], dir);
    await run("git", ["add", "-A"], dir);
    await run("git", ["commit", "-m", "Deploy GitHub Pages"], dir);
    await run("git", ["remote", "add", "origin", REMOTE], dir);
    await run("git", ["push", "-f", "origin", "gh-pages"], dir);
    console.log("[pages] published https://alevoldon.github.io/alevoldon-lab/");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (isMainModule(import.meta.url)) {
  main().catch((err) => {
    console.error(err?.message || err);
    process.exit(1);
  });
}
