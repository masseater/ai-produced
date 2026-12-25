import type { UserConfig } from "vite-plus";

type Task = NonNullable<NonNullable<UserConfig["run"]>["tasks"]>[string];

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
    `${rustupToolchain(root)} CARGO_BUILD_WARNINGS=deny cargo clippy -p ${crate} --all-targets --locked`,
  ]);

export const cargoTestTask = ({ crate, root }: Readonly<{ crate: string; root: string }>): Task =>
  crateTask([`${rustupToolchain(root)} cargo nextest run -p ${crate} --locked --no-tests=pass`]);
