import type { UserConfig } from "vite-plus";

export type Task = NonNullable<NonNullable<UserConfig["run"]>["tasks"]>[string];

export const rustupToolchain = (root: string): string => `RUSTUP_TOOLCHAIN=${root}/.pnpm/rust`;

const crateTask = (command: readonly string[]): Task => ({
  command: [...command],
  cache: {
    input: [{ auto: true }, { pattern: "!target/**", base: "workspace" }],
    output: [],
  },
});

export const cargoTask = ({ crate, root }: Readonly<{ crate: string; root: string }>): Task =>
  crateTask([
    `${rustupToolchain(root)} cargo fmt -p ${crate} --check`,
    `${rustupToolchain(root)} cargo clippy -p ${crate} --all-targets --locked -- -D warnings`,
  ]);

export const cargoTestTask = ({ crate, root }: Readonly<{ crate: string; root: string }>): Task =>
  crateTask([`${rustupToolchain(root)} cargo test -p ${crate} --locked`]);
