import { Elysia } from "@r_masseater/masseater-utils/workers-tracing/elysia";
import type { Elysia as Router } from "elysia";
import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

export const createRouter = <const Prefix extends string>(prefix: Prefix): Router<Prefix> =>
  new Elysia({ prefix, adapter: CloudflareAdapter, aot: false });
