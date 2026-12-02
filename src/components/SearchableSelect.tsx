import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface SearchableOption {
  label: string;
  value: string;
  count?: number;
}

interface SearchableSelectProps {
  id?: string;
  label: string;
  placeholder?: string;
  searchPlaceholder?: string;
  value: string;
  onChange: (value: string) => void;
  options: SearchableOption[];
  allLabel?: string;
}

export function SearchableSelect({
  id,
  label,
  placeholder = "Pilih salah satu...",
  searchPlaceholder = "Cari opsi...",
  value,
  onChange,
  options,
  allLabel = "Semua Pilihan",
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const selectId = id || generatedId;

  // Selected option label
  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  // Filtered options based on user search query inside popover
  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  const MAX_VISIBLE_OPTIONS = 100;
  const visibleOptions = useMemo(
    () => filteredOptions.slice(0, MAX_VISIBLE_OPTIONS),
    [filteredOptions]
  );

  function closeDropdown() {
    setIsOpen(false);
    setQuery("");
  }

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeDropdown();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Focus search input on open
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Keyboard navigation: Escape closes popover
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      closeDropdown();
    }
  }

  return (
    <div className="relative" ref={containerRef} onKeyDown={handleKeyDown}>
      <label
        htmlFor={selectId}
        className="mb-1.5 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>

      {/* Trigger Button */}
      <button
        id={selectId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition-colors focus:border-primary focus:outline-2 focus:outline-primary/20 ${
          isOpen
            ? "border-primary ring-2 ring-primary/20"
            : "border-slate-300 hover:border-slate-400"
        } ${value ? "text-slate-900 font-medium" : "text-slate-500"}`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <div className="flex shrink-0 items-center gap-1">
          {value && (
            <span
              role="button"
              aria-label="Hapus pilihan"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
                closeDropdown();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onChange("");
                  closeDropdown();
                }
              }}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              isOpen ? "rotate-180 text-primary" : ""
            }`}
          />
        </div>
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute left-0 top-full z-40 mt-1.5 w-full min-w-full sm:min-w-[340px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          {/* Search Input inside popover */}
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Bersihkan pencarian"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Options List */}
          <div
            role="listbox"
            className="max-h-60 overflow-y-auto space-y-0.5 text-sm"
          >
            {/* Option: Semua / Reset */}
            {!query && (
              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => {
                  onChange("");
                  closeDropdown();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium transition-colors ${
                  !value
                    ? "bg-primary-soft text-primary font-bold"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{allLabel}</span>
                {!value && <Check className="h-4 w-4 text-primary shrink-0" />}
              </button>
            )}

            {visibleOptions.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500">
                Tidak ada opsi yang sesuai dengan "{query}"
              </div>
            ) : (
              <>
                {visibleOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        closeDropdown();
                      }}
                      title={opt.label}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? "bg-primary-soft text-primary font-bold"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {typeof opt.count === "number" && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">
                            {opt.count}
                          </span>
                        )}
                        {isSelected && (
                          <Check className="h-4 w-4 text-primary shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
                {filteredOptions.length > MAX_VISIBLE_OPTIONS && (
                  <div className="px-3 py-2 text-center text-[11px] text-slate-400 border-t border-slate-100 mt-1">
                    Menampilkan {MAX_VISIBLE_OPTIONS} dari {filteredOptions.length} opsi. Ketik untuk mempersempit.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
