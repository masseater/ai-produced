# DESIGN.md

画面は `@r_masseater/plover/ui` の部品だけで組む。
色・余白・角丸・書体は各アプリの `src/theme.ts` で決め、ほかの場所で指定しない。
ブラウザの機能はBaseline Widely availableの範囲で使い、実装はmodern-web-guidanceスキルの指針に従う。
