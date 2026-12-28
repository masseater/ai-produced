# wiki

Serves the analysis wiki in `docs/wiki/` for browsing and natural-language search. It is a plover app: read the skills that `@r_masseater/plover` installs before changing it.

- The Markdown is read on the Worker only, in `src/content/pages.server.ts`, and reaches the browser through the `ListPages` and `GetPage` queries. `src/wiki-page/markdown.ts` draws it with the parts of `@r_masseater/plover/ui`.
- `SearchPages` embeds every section with Workers AI on the first search of an isolate and keeps the vectors in that isolate. Miniflare has no Workers AI, so the oracle test lists it as a known defect.
- Every push to main publishes the wiki: the `deploy` job of the `verify` workflow runs `deploy:production` after `verify` passes. It deploys the wiki and then checks the home page, an article, the link preview image and a search on the real address.
