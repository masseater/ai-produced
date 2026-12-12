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
      commit: "a1a43d22585ad23bc4e51dc45dd70be030315939",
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
      commit: "583b65a74d801452949eee62242c1e432b804b1e",
      root: "skills",
      skills: ["modern-web-guidance"],
    },
    "mkosir/typescript-style-guide": {
      commit: "170074a0df9b07f4a4a78e3596ec1edf06a14da7",
      root: "skills",
      skills: ["typescript-discriminated-unions", "typescript-variables"],
    },
    "obra/superpowers": {
      commit: "522986dabe61efd8bee711a6ffe30df679cf6195",
      root: "skills",
      skills: ["systematic-debugging", "verification-before-completion"],
    },
    "shadcn-ui/ui": {
      commit: "c666d3cf934de461faf5ebfb24717cf06ab3bbd5",
      root: "skills",
      skills: ["shadcn"],
    },
    "./docs/skills": { skills: "all" },
  },
  msch: {},
});
