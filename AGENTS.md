# pelgorna

Follow `mstyle`, a skill in the `mstyle` plugin of [masseater/agent-plugins](github:masseater/agent-plugins) that says which skills to load in each situation. The project settings of Claude Code enable that plugin and `mstyle-principles`, and `vp install` puts the other skills in `.agents/skills/`.

An AI makes songs here with the same steps a Vocaloid producer takes. Each piece lives in `songs/<number>-<name>/` with the products of each step and a log.md, the code of its tasks is in a workspace under `tools/`, and `docs/songs.md` describes the layout.

Each workspace has its own AGENTS.md describing it and the rules that apply only there. Read it before changing that workspace.

## Tech stack

The base stack is TypeScript 7, Effect, Vite+ and Rust.

## Commands

- `vp run verify` runs every check in this repository except the tests, including rustfmt and clippy. The pre-push hook runs the same checks.
- `vp run ci` runs verify and every test, including the crate tests. The `verify` workflow runs it on each push to main; tests do not run before a push.
- Run a Rust tool with `cargo run -p <crate> --bin <tool> -- <args>`.

## Rules

- Do not operate the screen (screenshots, clicks, key presses). Operate tools through MCP, scripts and project files only.
- Take each piece through the steps in `docs/songs.md` without skipping any step a human producer takes. After each step, write the decisions and the reasons for any redo in that piece's log.md.
- Judge rendered sound by analysis results such as loudness, spectrogram and pitch, and record the numbers in log.md.
- Wait for the owner's instruction before deploying to production or publishing anything outside the repository. Merging to main needs no such instruction, although the `verify` workflow then deploys the result.
- This repository is public. Do not add material derived from other people's songs or videos.
- Steps that need something on the Windows PC, such as REAPER or OpenUtau singers, run in a Remote Control session on that PC.
- No workflow that runs on `pull_request` runs the checks or the tests. `pr-title` reads the title, and `verify-renovate` runs the checks only for a pull request of Renovate.
