import { tracedElysia } from "@r_masseater/workers-otel/workers-tracing/elysia";
import type { Elysia as Router } from "elysia";
import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

export const createRouter = <const Prefix extends string>(prefix: Prefix): Router<Prefix> =>
  tracedElysia({ prefix, adapter: CloudflareAdapter, aot: false });
