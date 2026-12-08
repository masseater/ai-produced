import { Button } from "@workspace/ui/components/button";
import { Option, String as Str } from "effect";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { NO_QUERY, useSetSearchQuery } from "#/home/query";

/** @hime5 wiki.search-form.field */
const FIELD = "text";

/** @hime5 wiki.search-form.label */
const LABEL = "wikiを検索";

/** @hime5 wiki.search-form.placeholder */
const PLACEHOLDER = "例: 低域が厚くて音圧が高い曲";

/** @hime5 wiki.search-form.submit */
const SUBMIT = "検索";

/** @hime5 wiki.search-form.max-length */
const MAX_LENGTH = 200;

const textOf = (formData: Readonly<FormData>): string =>
  Option.fromNullishOr(formData.get(FIELD)).pipe(
    Option.filter((value) => typeof value === "string"),
    Option.map(Str.trim),
    Option.getOrElse(() => NO_QUERY),
  );

export const SearchForm = (): ReactNode => {
  const setQuery = useSetSearchQuery();
  const submit = useCallback(
    (formData: Readonly<FormData>) => {
      setQuery(textOf(formData));
    },
    [setQuery],
  );
  return (
    <search>
      <form className="flex gap-2" action={submit}>
        <input
          name={FIELD}
          type="search"
          aria-label={LABEL}
          maxLength={MAX_LENGTH}
          placeholder={PLACEHOLDER}
          className="bg-background h-9 flex-1 rounded-md border px-3 text-sm"
        />
        <Button type="submit">{SUBMIT}</Button>
      </form>
    </search>
  );
};
