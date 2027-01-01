"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { SearchSuggestions, suggestionId } from "@/components/SearchSuggestions";
import { useDebounced } from "@/lib/hooks/useDebounced";
import { usePostJson } from "@/lib/hooks/usePostJson";
import { searchHref, type SearchFilters } from "@/lib/routes";
import type { SuggestResponse } from "@/lib/types";

interface SearchBarProps {
  size?: "hero" | "compact";
  /** Current search: prefills the input, and its filters survive a new query. */
  filters?: SearchFilters;
}

const DEBOUNCE_MS = 280;
const MIN_SUGGEST_LENGTH = 2;

export function SearchBar({ size = "hero", filters }: SearchBarProps) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState(filters?.q ?? "");
  /** Only what the user typed asks for suggestions, never the prefilled query. */
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debounced = useDebounced(typed.trim(), DEBOUNCE_MS);
  const { lastData } = usePostJson<SuggestResponse>(
    debounced.length >= MIN_SUGGEST_LENGTH ? "/api/suggest" : null,
    { query: debounced },
  );

  const suggestions = typed.trim().length >= MIN_SUGGEST_LENGTH ? (lastData?.suggestions ?? []) : [];
  const expanded = open && suggestions.length > 0;
  const isHero = size === "hero";

  const change = (value: string) => {
    setQuery(value);
    setTyped(value);
    setOpen(true);
    setActiveIndex(-1);
  };

  const submit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setOpen(false);
    router.push(searchHref({ ...filters, q: trimmed }));
  };

  // Enter without a highlighted suggestion is left to the form's own submit.
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!expanded) return;
    const count = suggestions.length;
    const chosen = suggestions[activeIndex];

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % count);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? count - 1 : i - 1));
    } else if (e.key === "Enter" && chosen) {
      e.preventDefault();
      submit(chosen);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className="relative w-full">
      <form
        role="search"
        action="/search"
        onSubmit={(e) => {
          e.preventDefault();
          submit(query);
        }}
        className={`flex items-center gap-2 rounded-full border border-border bg-card px-4 shadow-sm transition-all duration-200 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30 ${isHero ? "h-14" : "h-11"}`}
      >
        <Icon name="search" size={isHero ? 22 : 18} className="shrink-0 text-muted-foreground" />
        <input
          type="search"
          name="q"
          value={query}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          placeholder="Search any topic to learn…"
          aria-label="Search topics"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-activedescendant={expanded && activeIndex >= 0 ? suggestionId(listId, activeIndex) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          className={`w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:appearance-none ${isHero ? "text-lg" : "text-base sm:text-sm"}`}
        />
        {query.length > 0 ? (
          <button
            type="button"
            onClick={() => change("")}
            aria-label="Clear search"
            className="shrink-0 rounded-full p-2 text-muted-foreground transition-transform duration-200 hover:scale-110 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon name="close" />
          </button>
        ) : null}
      </form>

      {expanded ? (
        <SearchSuggestions
          suggestions={suggestions}
          activeIndex={activeIndex}
          onSelect={submit}
          onHover={setActiveIndex}
          listId={listId}
        />
      ) : null}
    </div>
  );
}
