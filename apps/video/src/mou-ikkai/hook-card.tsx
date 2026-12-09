import { Array as Arr, pipe } from "effect";
import type { ReactNode } from "react";

import { HookRow } from "#/mou-ikkai/hook-row";

/** @hime5 video.hook-card.tiles */
const TILES = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"] as const;

/** @hime5 video.hook-card.hook-card-props */
export type HookCardProps = Readonly<{ sung: number; tiled: boolean }>;

export const HookCard = ({ sung, tiled }: HookCardProps): ReactNode => {
  if (!tiled) {
    return <HookRow sung={sung} size="card" />;
  }
  return (
    <div className="grid grid-cols-3 gap-x-24 gap-y-12">
      {pipe(
        TILES,
        Arr.map((tile) => <HookRow key={tile} sung={sung} size="tile" />),
      )}
    </div>
  );
};
