import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

export interface SearchSelectOption {
  value: string;
  /** Secondary text on the right of each row (e.g. the state for a city). */
  hint?: string;
  /** Extra spellings that should match while typing (e.g. "Bangalore" for Bengaluru). */
  keywords?: string[];
}

type OptionInput = string | SearchSelectOption;

interface SearchSelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: OptionInput[];
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  invalid?: boolean;
  allowClear?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

const toOption = (option: OptionInput): SearchSelectOption =>
  typeof option === 'string' ? { value: option } : option;

const MAX_ROWS = 60;

const fieldBase =
  'h-11 w-full rounded-lg border bg-white pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

/** Prefix matches first, then substring matches, then typed aliases, then a state prefix. */
const rankOption = (option: SearchSelectOption, query: string): number | null => {
  const value = option.value.toLowerCase();
  const hint = option.hint?.toLowerCase() ?? '';
  const keywords = option.keywords?.map((word) => word.toLowerCase()) ?? [];
  if (value.startsWith(query)) return 0;
  if (keywords.some((word) => word.startsWith(query))) return 1;
  if (value.includes(query)) return 2;
  if (keywords.some((word) => word.includes(query))) return 3;
  // "karn" lists Karnataka cities, but "beng" must not pull in all of West Bengal.
  if (hint.startsWith(query)) return 4;
  return null;
};

/**
 * Text field that only accepts a value from its list.
 *
 * Typing filters the list (`bang` â†’ Bengaluru), the committed value is always the
 * canonical spelling from `options`, and text that does not match an option is
 * discarded on blur so stored data never collects free-form or mixed-case places.
 */
const SearchSelect: React.FC<SearchSelectProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder = 'Start typingâ€¦',
  emptyText = 'No match in the list.',
  disabled = false,
  invalid = false,
  allowClear = false,
  className = '',
  'aria-label': ariaLabel,
  'aria-describedby': describedBy,
}) => {
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [text, setText] = useState(value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  // -1 means "no row highlighted", so Enter never overwrites an existing pick.
  const [activeIndex, setActiveIndex] = useState(-1);

  const normalized = options.map(toOption);

  const filtered = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalized.slice(0, MAX_ROWS);
    return normalized
      .map((option) => ({ option, rank: rankOption(option, q) }))
      .filter((entry): entry is { option: SearchSelectOption; rank: number } => entry.rank !== null)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, MAX_ROWS)
      .map((entry) => entry.option);
  })();

  // Keep the field in sync when the value changes from outside (form reset, save).
  useEffect(() => {
    if (!open) setText(value);
  }, [value, open]);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setText(value);
      }
    };
    document.addEventListener('mousedown', handlePointer);
    return () => document.removeEventListener('mousedown', handlePointer);
  }, [open, value]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const active = document.getElementById(`${listId}-option-${activeIndex}`);
    active?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open, listId]);

  const optionId = (index: number) => `${listId}-option-${index}`;

  const openList = () => {
    if (disabled) return;
    setQuery('');
    const index = normalized.findIndex((option) => option.value === value);
    setActiveIndex(index >= 0 && index < MAX_ROWS ? index : -1);
    setOpen(true);
  };

  const commit = (option: SearchSelectOption) => {
    onChange(option.value);
    setText(option.value);
    setOpen(false);
    setQuery('');
  };

  const closeAndRevert = () => {
    setOpen(false);
    setQuery('');
    setText(value);
  };

  const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setText(next);
    setQuery(next);
    setActiveIndex(next.trim() ? 0 : -1);
    if (!open) setOpen(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setActiveIndex((current) => Math.min(current + 1, Math.max(filtered.length - 1, 0)));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return;
      setActiveIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === 'Enter') {
      if (!open) {
        openList();
        return;
      }
      event.preventDefault();
      if (activeIndex >= 0 && filtered[activeIndex]) {
        commit(filtered[activeIndex]);
        return;
      }
      const exact = normalized.find(
        (option) => option.value.toLowerCase() === text.trim().toLowerCase(),
      );
      if (exact) commit(exact);
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeAndRevert();
      return;
    }

    if (event.key === 'Tab') {
      // Tab is allowed to move focus, but free text is never kept.
      const exact = normalized.find(
        (option) => option.value.toLowerCase() === text.trim().toLowerCase(),
      );
      if (exact && exact.value !== value) onChange(exact.value);
      else if (!exact) setText(value);
      setOpen(false);
      setQuery('');
    }
  };

  const selected = normalized.find((option) => option.value === value);
  const showClear = allowClear && Boolean(value) && !disabled;
  const listboxVisible = open && !disabled;

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={listboxVisible}
        aria-controls={listboxVisible ? listId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={
          listboxVisible && activeIndex >= 0 && filtered[activeIndex]
            ? optionId(activeIndex)
            : undefined
        }
        aria-invalid={invalid}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        value={text}
        placeholder={placeholder}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          openList();
          event.currentTarget.select();
        }}
        onBlur={(event) => {
          if (containerRef.current?.contains(event.relatedTarget as Node | null)) return;
          const typed = text.trim();
          const exact = normalized.find((option) => option.value.toLowerCase() === typed.toLowerCase());
          if (exact) {
            if (exact.value !== value) onChange(exact.value);
            setText(exact.value);
          } else {
            setText(value);
          }
          setOpen(false);
          setQuery('');
        }}
        className={`${fieldBase} border-slate-300 pl-3 ${
          invalid ? 'border-red-400' : ''
        }`}
      />

      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
        {showClear && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Clear"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onChange('');
              setText('');
              setOpen(false);
              inputRef.current?.focus();
            }}
            className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
        <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
      </div>

      {listboxVisible && (
        <ul
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 top-full z-50 mt-1 max-h-60 w-[max(100%,16rem)] min-w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-sm"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-sm text-slate-500">
              {emptyText}
              {query.trim() && (
                <span className="mt-0.5 block text-xs text-slate-400">
                  Nothing matches â€œ{query.trim()}â€. Check the spelling or pick from the list.
                </span>
              )}
            </li>
          ) : (
            filtered.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = index === activeIndex;
              return (
                <li
                  key={option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => commit(option)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${
                    isActive ? 'bg-stone-100 text-stone-900' : 'text-slate-800'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-stone-900" aria-hidden="true" />
                    ) : (
                      <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{option.value}</span>
                  </span>
                  {option.hint && (
                    <span className="shrink-0 text-xs text-slate-500">{option.hint}</span>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchSelect;
