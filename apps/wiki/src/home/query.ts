import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { Atom } from "effect/reactivity";

/** @hime5 wiki.query.no-query */
export const NO_QUERY = "";

/** @hime5 wiki.query.search-query-atom */
const searchQueryAtom = Atom.make(NO_QUERY);

export const useSearchQuery = (): string => useAtomValue(searchQueryAtom);

export const useSetSearchQuery = (): ((query: string) => void) => useAtomSet(searchQueryAtom);
