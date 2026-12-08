import { Match } from "effect";
import type { ReactNode } from "react";

import { WikiLink } from "#/ui";
import { resolveLink } from "#/wiki-page/links";

/** @hime5 wiki.markdown-link.link-class */
const LINK_CLASS = "underline";

/** @hime5 wiki.markdown-link.new-tab-label */
const NEW_TAB_LABEL = "（新しいタブで開く）";

export const MarkdownLink = ({
  href,
  source,
  children,
}: Readonly<{ href: string; source: string; children: ReactNode }>): ReactNode =>
  Match.value(resolveLink({ href, currentPath: source })).pipe(
    Match.discriminatorsExhaustive("kind")({
      page: (link) => (
        <WikiLink section={link.section} name={link.name}>
          {children}
        </WikiLink>
      ),
      external: (link) => (
        <a href={link.href} className={LINK_CLASS} rel="noreferrer" target="_blank">
          {children}
          <span className="sr-only">{NEW_TAB_LABEL}</span>
        </a>
      ),
    }),
  );
