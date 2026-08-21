/**
 * GitHub Pages lives at /<repo>/ on project sites and at / on user/org sites
 * or custom domains. The Pages build (GITHUB_PAGES=1) and Vite share this.
 */
export function normalizeBase(value) {
  if (!value || value === "/") return "/";
  const withLead = value.startsWith("/") ? value : `/${value}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

export function isPagesBuild(env = process.env) {
  return env.GITHUB_PAGES === "1" || env.GITHUB_PAGES === "true";
}

export function resolvePagesBase(env = process.env) {
  if (env.BASE_PATH) return normalizeBase(env.BASE_PATH);
  if (!isPagesBuild(env)) return "/";
  const repo = env.GITHUB_REPOSITORY;
  if (repo) {
    const [owner, name] = repo.split("/");
    if (name && owner && name.toLowerCase() === `${owner}.github.io`.toLowerCase()) {
      return "/";
    }
    if (name) return normalizeBase(`/${name}`);
  }
  return "/alevoldon-lab/";
}

export function routerBasepathFromBase(base) {
  if (!base || base === "/") return undefined;
  return base.replace(/\/+$/, "") || undefined;
}
