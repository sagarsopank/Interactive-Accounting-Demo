import React from 'react';

interface TallyYesNoPopupProps {
  highlightedValue: 'Yes' | 'No';
  onHighlightChange: (value: 'Yes' | 'No') => void;
  onSelect: (value: 'Yes' | 'No') => void;
  label?: string;
}

export const TallyYesNoPopup: React.FC<TallyYesNoPopupProps> = ({
  highlightedValue,
  onHighlightChange,
  onSelect,
  label = 'Yes or No',
}) => {
  return (
    <div
      data-keep-clear="yesno-popup"
      data-dropdown-open="true"
      role="listbox"
      aria-label={label}
      className="absolute left-full top-1/2 -translate-y-1/2 ml-2 w-[70px] bg-[#dfeef9] border border-[#2c649c] shadow-md z-30 text-[10.5px] tally-stage-font select-none"
    >
      <div className="bg-[#2c649c] text-white font-semibold px-2 py-0.5 text-[9.5px] leading-tight">
        Select
      </div>
      {(['Yes', 'No'] as const).map((opt) => {
        const isActive = highlightedValue === opt;
        return (
          <button
            key={opt}
            type="button"
            role="option"
            aria-selected={isActive}
            onMouseEnter={() => onHighlightChange(opt)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(opt)}
            className={`w-full text-left px-2 py-0.5 cursor-pointer flex items-center justify-between ${
              isActive
                ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                : 'text-[#1d5b91] hover:bg-[#cde3f5]'
            }`}
          >
            <span>
              <span className="underline">{opt[0]}</span>
              {opt.slice(1)}
            </span>
          </button>
        );
      })}
    </div>
  );
};
