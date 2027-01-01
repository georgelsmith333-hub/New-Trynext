import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("social authentication availability", () => {
  it("offers Facebook only when it can work, so no button leads nowhere", () => {
    const login = readFileSync(new URL("./Login.tsx", import.meta.url), "utf8");
    const signup = readFileSync(new URL("./Signup.tsx", import.meta.url), "utf8");

    expect(login).toContain("Sign in with Facebook");
    expect(signup).toContain("Sign up with Facebook");
    expect(login).toContain("{facebookAppId && (");
    expect(signup).toContain("{facebookAppId && (");
    expect(login).toContain('href="/forgot-password"');
  });

  it("documents the database-backed OAuth settings and production origins", () => {
    const guide = readFileSync(new URL("./admin/AdminFacebookGuide.tsx", import.meta.url), "utf8");

    expect(guide).toContain("Authentication &amp; OAuth");
    expect(guide).toContain("https://trynext.shop");
    expect(guide).toContain("https://www.trynext.shop");
    expect(guide).toContain("loads and initializes the Facebook SDK automatically");
    expect(guide).toContain("loads the Google Identity Services script automatically");
  });
});
