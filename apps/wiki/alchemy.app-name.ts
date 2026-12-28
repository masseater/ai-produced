import { appNamed } from "@r_masseater/workers-otel/app-name";

/** @hime5 wiki.alchemy-app-name.app-name */
export const APP_NAME = "ai-produced-wiki";

export const { prefix: PREFIX, requireAppPrefix } = appNamed(APP_NAME);
