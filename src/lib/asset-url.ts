/**
 * Prefix a public-file path with Vite's `base`.
 * GitHub Pages project sites serve the app under `/alevoldon-lab/`.
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const rel = path.replace(/^\/+/, "");
  return base.endsWith("/") ? `${base}${rel}` : `${base}/${rel}`;
}

/** TanStack Router `basepath` — no trailing slash. Undefined at the site root. */
export function routerBasepath(): string | undefined {
  const base = import.meta.env.BASE_URL || "/";
  const trimmed = base.replace(/\/+$/, "");
  return trimmed || undefined;
}
