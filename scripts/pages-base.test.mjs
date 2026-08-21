import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isPagesBuild,
  normalizeBase,
  resolvePagesBase,
  routerBasepathFromBase,
} from "./pages-base.mjs";

describe("pages-base", () => {
  it("normalizes with leading and trailing slashes", () => {
    assert.equal(normalizeBase("/"), "/");
    assert.equal(normalizeBase("alevoldon-lab"), "/alevoldon-lab/");
    assert.equal(normalizeBase("/alevoldon-lab"), "/alevoldon-lab/");
    assert.equal(normalizeBase("/alevoldon-lab/"), "/alevoldon-lab/");
  });

  it("stays at root unless this is a Pages build", () => {
    assert.equal(isPagesBuild({}), false);
    assert.equal(resolvePagesBase({}), "/");
    assert.equal(resolvePagesBase({ GITHUB_PAGES: "1" }), "/alevoldon-lab/");
  });

  it("uses the repo name for project sites and / for user sites", () => {
    assert.equal(
      resolvePagesBase({ GITHUB_PAGES: "true", GITHUB_REPOSITORY: "ALEVOLDON/alevoldon-lab" }),
      "/alevoldon-lab/",
    );
    assert.equal(
      resolvePagesBase({ GITHUB_PAGES: "1", GITHUB_REPOSITORY: "ALEVOLDON/alevoldon.github.io" }),
      "/",
    );
  });

  it("lets BASE_PATH win (custom domain)", () => {
    assert.equal(
      resolvePagesBase({
        GITHUB_PAGES: "1",
        GITHUB_REPOSITORY: "ALEVOLDON/alevoldon-lab",
        BASE_PATH: "/",
      }),
      "/",
    );
  });

  it("strips the trailing slash for the router basepath", () => {
    assert.equal(routerBasepathFromBase("/"), undefined);
    assert.equal(routerBasepathFromBase("/alevoldon-lab/"), "/alevoldon-lab");
  });
});
