import { Icon } from "@/components/Icon";

interface SearchSuggestionsProps {
  suggestions: string[];
  activeIndex: number;
  onSelect: (text: string) => void;
  onHover: (index: number) => void;
  listId: string;
}

/** Option id, shared with the input's `aria-activedescendant`. */
export function suggestionId(listId: string, index: number): string {
  return `${listId}-${index}`;
}

export function SearchSuggestions({ suggestions, activeIndex, onSelect, onHover, listId }: SearchSuggestionsProps) {
  return (
    <ul
      id={listId}
      role="listbox"
      aria-label="Suggestions"
      className="animate-scale-in absolute left-0 right-0 top-full z-50 mt-2 origin-top overflow-hidden rounded-xl border border-border bg-card p-1 shadow-xl shadow-black/10"
    >
      {suggestions.map((text, i) => (
        <li
          key={text}
          id={suggestionId(listId, i)}
          role="option"
          aria-selected={i === activeIndex}
          // mousedown fires before the input's blur would close the list.
          onMouseDown={(e) => {
            e.preventDefault();
            onSelect(text);
          }}
          onMouseEnter={() => onHover(i)}
          className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
            i === activeIndex ? "bg-muted text-foreground" : "text-muted-foreground"
          }`}
        >
          <Icon name="search" size={15} className="shrink-0 opacity-60" />
          <span className="truncate">{text}</span>
        </li>
      ))}
    </ul>
  );
}
