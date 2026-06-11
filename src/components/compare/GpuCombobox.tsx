import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useDeferredValue,
  useId,
  Fragment,
} from "react";
import type { ReactNode, KeyboardEvent, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ChevronDown } from "lucide-react";
import { ALL_GPUS, gpuMatchesQuery, type GPU } from "@/data/gpus";
import { getBrandDot } from "@/lib/hardware-utils";
import { parseVramGB } from "@/lib/compare-engine";
import { getRecentCompare } from "@/lib/recent-compare";

// Stable ordering: brand alpha, then newest first, then name.
const SORTED_GPUS = [...ALL_GPUS].sort((a, b) => {
  if (a.brand !== b.brand) return a.brand.localeCompare(b.brand);
  if (a.releaseYear !== b.releaseYear) return b.releaseYear - a.releaseYear;
  return a.name.localeCompare(b.name);
});

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Build a separator-tolerant regex so a normalised query ("4060ti") still
// highlights the spaced original ("RTX 4060 Ti"). Each query char may be
// followed by hyphens/spaces in the source text.
function buildHighlightRegex(query: string): RegExp | null {
  const tokens = query.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const patterns = tokens.map((t) =>
    t
      .split("")
      .map((ch) => escapeRegExp(ch))
      .join("[-\\s]*"),
  );
  try {
    return new RegExp(`(${patterns.join("|")})`, "ig");
  } catch {
    return null;
  }
}

function highlight(text: string, regex: RegExp | null): ReactNode {
  if (!regex) return text;
  const parts: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  regex.lastIndex = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match[0].length === 0) {
      regex.lastIndex++;
      continue;
    }
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(
      <mark key={match.index} className="bg-transparent text-primary font-bold">
        {match[0]}
      </mark>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

interface GpuComboboxProps {
  value: GPU | null;
  onChange: (gpu: GPU | null) => void;
  excludeSlug?: string;
  ariaLabel: string;
  placeholder?: string;
}

export function GpuCombobox({
  value,
  onChange,
  excludeSlug,
  ariaLabel,
  placeholder = "Search GPUs...",
}: GpuComboboxProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const listId = useId();
  const optionId = (i: number) => `${listId}-opt-${i}`;

  const deferredQuery = useDeferredValue(query);
  const trimmed = deferredQuery.trim();
  const isEmptyQuery = trimmed === "";

  const hlRegex = useMemo(() => buildHighlightRegex(deferredQuery), [deferredQuery]);

  // Selectable pool excludes the GPU already chosen in the other selector.
  const pool = useMemo(
    () => SORTED_GPUS.filter((g) => g.slug !== excludeSlug),
    [excludeSlug],
  );

  // Recents read fresh each time the dropdown opens (localStorage is sync).
  const recents = useMemo(() => (open ? getRecentCompare() : []), [open]);

  const { items, recentCount } = useMemo(() => {
    if (trimmed) {
      return {
        items: pool.filter((g) => gpuMatchesQuery(g, trimmed)),
        recentCount: 0,
      };
    }
    if (recents.length === 0) return { items: pool, recentCount: 0 };
    const recentSet = new Set(recents);
    const recentGpus = recents
      .map((slug) => pool.find((g) => g.slug === slug))
      .filter((g): g is GPU => Boolean(g));
    const rest = pool.filter((g) => !recentSet.has(g.slug));
    return { items: [...recentGpus, ...rest], recentCount: recentGpus.length };
  }, [trimmed, pool, recents]);

  // Reset the active option whenever the (deferred) query or open state changes.
  useEffect(() => {
    setActiveIndex(0);
  }, [deferredQuery, open]);

  // Keep the active option scrolled into view.
  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const select = (gpu: GPU) => {
    onChange(gpu);
    setQuery("");
    setOpen(false);
    setActiveIndex(0);
    inputRef.current?.blur();
  };

  const clear = () => {
    onChange(null);
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      if (open && items[activeIndex]) {
        e.preventDefault();
        select(items[activeIndex]);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        close();
        inputRef.current?.blur();
      }
    } else if (e.key === "Home") {
      if (open) {
        e.preventDefault();
        setActiveIndex(0);
      }
    } else if (e.key === "End") {
      if (open) {
        e.preventDefault();
        setActiveIndex(items.length - 1);
      }
    }
  };

  const hasActive = open && Boolean(items[activeIndex]);

  return (
    <div className="relative">
      <div
        className={`flex items-center gap-2 rounded-lg border bg-background px-3 transition-colors ${
          open ? "border-primary ring-2 ring-primary/40" : "border-white/10"
        }`}
      >
        {value && !open ? (
          <span
            className={`h-2.5 w-2.5 rounded-full shrink-0 ${getBrandDot(value.brand)}`}
          />
        ) : (
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={hasActive ? optionId(activeIndex) : undefined}
          aria-label={ariaLabel}
          autoComplete="off"
          inputMode="search"
          spellCheck={false}
          value={open ? query : value?.name ?? ""}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          onChange={(e) => {
            if (!open) setOpen(true);
            setQuery(e.target.value);
          }}
          onKeyDown={onKeyDown}
          onBlur={close}
          className="min-h-[44px] min-w-0 flex-1 bg-transparent py-2 text-base text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
        />

        {(value || query) && (
          <button
            type="button"
            aria-label="Clear selection"
            onMouseDown={(e: MouseEvent<HTMLButtonElement>) => {
              e.preventDefault();
              clear();
            }}
            className="grid h-8 w-8 shrink-0 place-items-center rounded text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onMouseDown={(e: MouseEvent<HTMLButtonElement>) => {
            e.preventDefault();
            if (open) {
              close();
              inputRef.current?.blur();
            } else {
              inputRef.current?.focus();
            }
          }}
          className="grid h-8 w-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto overflow-x-hidden rounded-lg border border-white/10 bg-[#0d0f14] py-1 shadow-2xl"
          >
            {items.length === 0 ? (
              <li
                role="presentation"
                className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground"
              >
                <Search className="h-4 w-4 shrink-0" />
                No GPUs found
              </li>
            ) : (
              items.map((g, i) => {
                const showRecentHeading =
                  isEmptyQuery && recentCount > 0 && i === 0;
                const showAllHeading =
                  isEmptyQuery && recentCount > 0 && i === recentCount;
                const active = i === activeIndex;
                return (
                  <Fragment key={g.slug}>
                    {showRecentHeading && (
                      <li
                        role="presentation"
                        className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60"
                      >
                        Recently compared
                      </li>
                    )}
                    {showAllHeading && (
                      <li
                        role="presentation"
                        className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60"
                      >
                        All GPUs
                      </li>
                    )}
                    <li
                      id={optionId(i)}
                      role="option"
                      aria-selected={active}
                      ref={(el: HTMLLIElement | null) => {
                        optionRefs.current[i] = el;
                      }}
                      onMouseEnter={() => setActiveIndex(i)}
                      onMouseDown={(e: MouseEvent<HTMLLIElement>) => {
                        if (e.button !== 0) return;
                        e.preventDefault();
                        select(g);
                      }}
                      className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 px-3 ${
                        active ? "bg-primary/10" : ""
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${getBrandDot(g.brand)}`}
                      />
                      <span className="min-w-0 flex-1 truncate font-mono text-sm font-semibold text-foreground">
                        {highlight(g.name, hlRegex)}
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{highlight(g.brand, hlRegex)}</span>
                        <span className="text-muted-foreground/40">•</span>
                        <span className="tabular-nums">{parseVramGB(g.vram)}GB</span>
                      </span>
                    </li>
                  </Fragment>
                );
              })
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
