import React, { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

interface TallyListOfStatesPanelProps {
  options: readonly string[];
  highlightedIndex: number;
  selectedValue: string;
  searchQuery: string;
  autoFocusList?: boolean;
  onSearchChange: (nextQuery: string) => void;
  onHighlightIndexChange: (idx: number) => void;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const TallyListOfStatesPanel: React.FC<TallyListOfStatesPanelProps> = ({
  options,
  highlightedIndex,
  selectedValue,
  searchQuery,
  autoFocusList = true,
  onSearchChange,
  onHighlightIndexChange,
  onSelect,
  onClose,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  const updateScrollIndicator = () => {
    const el = scrollContainerRef.current;
    if (!el) {
      setHasMoreBelow(false);
      return;
    }
    setHasMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  useEffect(() => {
    updateScrollIndicator();
  }, [options]);

  // Transfer DOM focus straight into List of States when opened
  useEffect(() => {
    if (!autoFocusList) return;
    const raf = window.requestAnimationFrame(() => {
      scrollContainerRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [autoFocusList]);

  useEffect(() => {
    const activeEl = optionRefs.current[highlightedIndex];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
    const raf = window.requestAnimationFrame(updateScrollIndicator);
    return () => window.cancelAnimationFrame(raf);
  }, [highlightedIndex, options]);

  const showNotApplicableDivider = options.length > 1 && options[0] === 'Not Applicable';

  return (
    <div
      data-keep-clear="state-list"
      data-dropdown-open="true"
      aria-label="List of States"
      className="absolute top-0 right-0 bottom-0 w-[26.5%] min-w-[218px] max-w-[300px] bg-[#e6f2fa] border-l border-[#4f7ba5] shadow-[-4px_0_16px_rgba(15,35,51,0.16)] flex flex-col z-30 tally-stage-font select-none"
    >
      {/* Authentic TallyPrime royal-blue header bar matching real screenshots */}
      <div className="h-[22px] shrink-0 bg-[#2c649c] text-white px-2 flex items-center justify-between text-[11px] font-semibold">
        <span>List of States</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close List of States"
          className="text-white/85 hover:text-white p-0.5 cursor-pointer"
        >
          <X className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>

      {/* Right-aligned utility links directly below header (authentic TallyPrime layout) */}
      <div className="shrink-0 bg-[#e6f2fa] border-b border-[#9fbcd6] px-2.5 py-1 flex flex-col items-end gap-0.5 text-[10px] leading-tight">
        <span className="text-[#111827] font-medium">New State</span>
        <span className="text-[#111827] font-medium">Change Country</span>
      </div>

      {/* Live prefix search bar (visible & editable so users see their filter immediately) */}
      {searchQuery.length > 0 && (
        <div className="shrink-0 bg-white border-b border-[#b9cfe0] px-2 py-1 flex items-center gap-1.5 text-[10.5px]">
          <Search className="w-3 h-3 text-[#2c649c] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#111827] truncate flex-1" data-testid="state-search-query">
            {searchQuery}
          </span>
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear state search"
            className="text-[#64748b] hover:text-[#111827] cursor-pointer"
          >
            <X className="w-2.5 h-2.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Scrollable alphabetical Indian States & UTs list */}
      <div
        ref={scrollContainerRef}
        role="listbox"
        tabIndex={-1}
        aria-label="Indian States and Union Territories"
        onScroll={updateScrollIndicator}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden py-0.5 outline-none"
      >
        {options.length === 0 ? (
          <div className="px-2.5 py-3 text-[10.5px] text-[#475569] italic">
            No matching states for “{searchQuery}”
          </div>
        ) : (
          options.map((stateName, idx) => {
            const isHighlighted = idx === highlightedIndex;
            const isCurrent = selectedValue === stateName && highlightedIndex !== idx;
            const isNotApplicable = stateName === 'Not Applicable';

            return (
              <React.Fragment key={stateName}>
                <button
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseEnter={() => onHighlightIndexChange(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  onClick={() => onSelect(stateName)}
                  className={`w-full text-left px-2 py-[1.5px] text-[10.5px] leading-[15px] flex items-center gap-1 cursor-pointer transition-colors ${
                    isHighlighted
                      ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                      : isCurrent
                        ? 'bg-[#cde3f5] text-[#111827] font-medium'
                        : isNotApplicable
                          ? 'bg-[#dce7f0] text-[#111827] font-medium hover:bg-[#cde3f5]'
                          : 'text-[#111827] hover:bg-[#cde3f5]'
                  }`}
                >
                  <span className="truncate">
                    {isNotApplicable ? '♦ Not Applicable' : stateName}
                  </span>
                </button>
                {showNotApplicableDivider && idx === 0 && (
                  <div className="border-b border-[#b9cfe0] my-0.5" />
                )}
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* Bottom-right scroll cue matching screenshot (1 ▼) */}
      <div className="h-[18px] shrink-0 bg-[#dcebf7] border-t border-[#c4d7e6] px-2 flex items-center justify-between text-[9.5px] text-[#475569]">
        <span className="truncate">
          {searchQuery ? `${options.length} match${options.length === 1 ? '' : 'es'}` : 'Type to filter'}
        </span>
        <span className={`font-semibold tabular-nums ${hasMoreBelow ? 'opacity-90' : 'opacity-30'}`}>
          {hasMoreBelow ? '1 ▼' : '✓'}
        </span>
      </div>
    </div>
  );
};
