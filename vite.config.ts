import { repositoryConfig } from "@r_masseater/msch/config";
import { defineConfig } from "vite-plus";

export default defineConfig({
  ...(await repositoryConfig({
    root: import.meta.dirname,
    usage: { endpoint: "https://telemetry.masseater.dev" },
    fallow: {
      production: true,
      ignoreDependencies: ["@effect/language-service"],
      ignoreExports: [{ file: "**/generated/**", exports: ["*"] }],
      overrides: [{ files: ["**/generated/**"], rules: { "unused-enum-members": "off" } }],
      duplicates: { ignore: ["**/generated/**"] },
      health: { ignore: ["**/generated/**"] },
      framework: [
        {
          name: "tanstack-start",
          enablers: ["@tanstack/react-start"],
          entryPointRole: "runtime",
          entryPoints: [
            "src/{router,start,client,server}.{ts,tsx}",
            "src/server/index.{ts,tsx}",
            "src/routes/**/*.{ts,tsx}",
          ],
          alwaysUsed: ["src/generated/routeTree.gen.ts"],
        },
      ],
      rules: { "coverage-gaps": "off" },
    },
  })),
  skills: {
    "better-auth/skills": {
      commit: "20c9e88a5c007461a703f1c213572b073196113e",
      skills: [
        "better-auth-best-practices",
        "better-auth-security-best-practices",
        "email-and-password-best-practices",
      ],
    },
    "cloudflare/skills": {
      commit: "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
      root: "skills",
      skills: ["cloudflare", "workers-best-practices"],
    },
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
    "elysiajs/skills": {
      commit: "1466d85aa4f2a0fec91f71311e65bbfa91aa7dc5",
      skills: ["elysiajs"],
    },
    "feature-sliced/skills": {
      commit: "5e95aaebb84541742686e56352b7569acf4306f1",
      skills: ["feature-sliced-design"],
    },
    "GoogleChrome/modern-web-guidance": {
      commit: "9eb7c2884b645e85d6da1731fcaa96f5146f01a6",
      root: "skills",
      skills: ["modern-web-guidance"],
    },
    "mkosir/typescript-style-guide": {
      commit: "170074a0df9b07f4a4a78e3596ec1edf06a14da7",
      root: "skills",
      skills: ["typescript-discriminated-unions", "typescript-variables"],
    },
    "obra/superpowers": {
      commit: "22f0b463e7a5e579904dd6211a520321035526f7",
      root: "skills",
      skills: ["systematic-debugging", "verification-before-completion"],
    },
    "shadcn-ui/ui": {
      commit: "4057453399be6b9737a1645da46a78acc415c93a",
      root: "skills",
      skills: ["shadcn"],
    },
    "./docs/skills": { skills: "all" },
  },
  msch: {},
});
