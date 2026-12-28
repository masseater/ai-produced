import type { Section } from "#/content/index.ts";

export const pageHref = ({ section, name }: Readonly<{ section: Section; name: string }>): string =>
  `/wiki/${section}/${encodeURIComponent(name)}`;
