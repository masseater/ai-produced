import { defineConfig } from "vite-plus";

export default defineConfig({
  run: {
    tasks: {
      studio: {
        command:
          "remotion studio src/register.ts --public-dir ../../songs/001-mou-ikkai/04-reaper/render",
        cache: false,
      },
      render: {
        command:
          "remotion render src/register.ts MouIkkai --public-dir ../../songs/001-mou-ikkai/04-reaper/render",
        cache: false,
      },
      timing:
        "cargo run -q -p song --bin lyric-timing -- ../../songs/001-mou-ikkai/02-composition/score.toml ../../songs/001-mou-ikkai/02-composition/generated/vocal.tsv src/mou-ikkai/generated/mou-ikkai.json",
    },
  },
});
