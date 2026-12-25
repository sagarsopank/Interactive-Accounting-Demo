import React, { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

interface TallyRightListPanelProps {
  title: string;
  options: readonly string[];
  optionRightLabels?: Record<string, string>;
  highlightedIndex: number;
  selectedValue: string;
  searchQuery: string;
  utilityLinks?: readonly string[];
  diamondValues?: readonly string[];
  keepClearId?: string;
  widthClass?: string;
  autoFocusList?: boolean;
  minimalChrome?: boolean;
  onSearchChange: (nextQuery: string) => void;
  onHighlightIndexChange: (idx: number) => void;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const TallyRightListPanel: React.FC<TallyRightListPanelProps> = ({
  title,
  options,
  optionRightLabels,
  highlightedIndex,
  selectedValue,
  searchQuery,
  utilityLinks = [],
  diamondValues = ['Not Applicable', 'Unknown', 'End of List'],
  keepClearId = 'right-list',
  widthClass = 'w-[25.5%] min-w-[216px] max-w-[290px]',
  autoFocusList = true,
  minimalChrome = false,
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

  // Transfer DOM focus straight into the list panel when it opens (prevents background input trapping Enter)
  useEffect(() => {
    if (!autoFocusList) return;
    const raf = window.requestAnimationFrame(() => {
      scrollContainerRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [autoFocusList, title]);

  useEffect(() => {
    const activeEl = optionRefs.current[highlightedIndex];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
    const raf = window.requestAnimationFrame(updateScrollIndicator);
    return () => window.cancelAnimationFrame(raf);
  }, [highlightedIndex, options]);

  const showTopDivider =
    options.length > 1 && diamondValues.includes(options[0]);

  return (
    <div
      data-keep-clear={keepClearId}
      data-dropdown-open="true"
      aria-label={title}
      className={`absolute top-0 right-0 bottom-0 ${widthClass} bg-[#e6f2fa] border-l border-[#4f7ba5] shadow-[-4px_0_16px_rgba(15,35,51,0.16)] flex flex-col z-30 tally-stage-font select-none`}
    >
      {/* Authentic TallyPrime royal-blue header bar matching real screenshots */}
      <div className="h-[22px] shrink-0 bg-[#2c649c] text-white px-2 flex items-center justify-between text-[11px] font-semibold">
        <span className="truncate">{title}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${title}`}
          className="text-white/85 hover:text-white p-0.5 cursor-pointer"
        >
          <X className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>

      {/* Optional right-aligned TallyPrime utility links (Create, Show More, etc.) */}
      {utilityLinks.length > 0 && (
        <div className="shrink-0 bg-[#e6f2fa] border-b border-[#9fbcd6] px-2.5 py-1 flex flex-col items-end gap-0.5 text-[10px] leading-tight">
          {utilityLinks.map((lnk) => (
            <span key={lnk} className="text-[#111827] font-medium">
              {lnk}
            </span>
          ))}
        </div>
      )}

      {/* Live prefix search bar */}
      {searchQuery.length > 0 && (
        <div className="shrink-0 bg-white border-b border-[#b9cfe0] px-2 py-1 flex items-center gap-1.5 text-[10.5px]">
          <Search className="w-3 h-3 text-[#2c649c] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#111827] truncate flex-1">
            {searchQuery}
          </span>
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label={`Clear ${title} search`}
            className="text-[#64748b] hover:text-[#111827] cursor-pointer"
          >
            <X className="w-2.5 h-2.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Scrollable alphabetical list */}
      <div
        ref={scrollContainerRef}
        role="listbox"
        tabIndex={-1}
        aria-label={title}
        onScroll={updateScrollIndicator}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden py-0.5 outline-none"
      >
        {options.length === 0 ? (
          <div className="px-2.5 py-3 text-[10.5px] text-[#475569] italic">
            No match for “{searchQuery}”
          </div>
        ) : (
          options.map((item, idx) => {
            const isHighlighted = idx === highlightedIndex;
            const isCurrent = selectedValue === item && highlightedIndex !== idx;
            const hasDiamond = diamondValues.includes(item);
            const rightLabel = optionRightLabels?.[item];

            return (
              <React.Fragment key={item}>
                <button
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseEnter={() => onHighlightIndexChange(idx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelect(item)}
                  className={`w-full text-left px-2 py-[2px] text-[10.5px] leading-[15px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isHighlighted
                      ? 'bg-[#f9b919] text-[#111827] font-semibold'
                      : isCurrent
                        ? 'bg-[#cde3f5] text-[#111827] font-medium'
                        : hasDiamond
                          ? 'bg-[#dce7f0] text-[#111827] font-medium hover:bg-[#cde3f5]'
                          : 'text-[#111827] hover:bg-[#cde3f5]'
                  }`}
                >
                  <span className="truncate">{hasDiamond ? `♦ ${item}` : item}</span>
                  {rightLabel && (
                    <span className="italic tabular-nums text-[10px] text-[#111827] shrink-0">
                      {rightLabel}
                    </span>
                  )}
                </button>
                {showTopDivider && idx === 0 && (
                  <div className="border-b border-[#b9cfe0] my-0.5" />
                )}
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* Bottom cue bar */}
      {!minimalChrome && (
        <div className="h-[18px] shrink-0 bg-[#dcebf7] border-t border-[#c4d7e6] px-2 flex items-center justify-between text-[9.5px] text-[#475569]">
          <span className="truncate">
            {searchQuery ? `${options.length} match${options.length === 1 ? '' : 'es'}` : 'Type to filter'}
          </span>
          <span className={`font-semibold tabular-nums ${hasMoreBelow ? 'opacity-90' : 'opacity-30'}`}>
            {hasMoreBelow ? '1 ▼' : '✓'}
          </span>
        </div>
      )}
    </div>
  );
};
