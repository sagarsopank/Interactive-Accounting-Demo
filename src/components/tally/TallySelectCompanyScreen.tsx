import React from 'react';

export interface SelectCompanyOption {
  id: string;
  number: string;
  name: string;
  period: string;
  subGroupCount: number;
}

interface TallySelectCompanyScreenProps {
  companies: SelectCompanyOption[];
  expectedCompanyId: string;
  highlightedIndex: number;
  searchQuery: string;
  highlightTarget?: string;
  onHighlightIndexChange: (index: number) => void;
  onSelectCompany: (company: SelectCompanyOption) => void;
}

function formatTallyShortDate(isoOrLabel: string): string {
  return isoOrLabel.replace(/20(\d\d)/g, '$1');
}

/**
 * Exact TallyPrime EDU Select Company screen layout:
 * - Solid neutral gray background (#bcc0c4)
 * - Centered white "Select Company" box with narrow pale-yellow input bar
 * - Tall "List of Companies" panel stretching to the bottom bar
 * - Right-aligned utility commands (Create Company, Select Remote Company, Specify Path)
 * - Bold path header, diamond Up row, italic (Number) & Period columns, golden highlight row
 */
export const TallySelectCompanyScreen: React.FC<TallySelectCompanyScreenProps> = ({
  companies,
  expectedCompanyId,
  highlightedIndex,
  searchQuery,
  highlightTarget,
  onHighlightIndexChange,
  onSelectCompany,
}) => {
  return (
    <div className="relative flex-1 min-h-0 overflow-hidden tally-stage-font bg-[#bcc0c4] flex flex-col items-center select-none">
      {/* Top Centered White "Select Company" Search Box */}
      <div className="w-[24.8%] min-w-[230px] max-w-[300px] bg-white border-x border-b border-[#6e7e91] px-2 pt-1.5 pb-1 flex flex-col items-center shrink-0">
        <div className="text-[11px] font-bold text-[#000000] leading-tight mb-1.5">
          Select Company
        </div>
        <div className="w-full h-[18px] px-1 bg-[#fdf0be] border border-[#2a629d] text-[10.5px] font-bold text-[#000000] flex items-center">
          {searchQuery ? (
            <span className="truncate">{searchQuery}</span>
          ) : (
            <span className="font-mono text-[11px] leading-none text-[#000000] animate-pulse">
              _
            </span>
          )}
        </div>
      </div>

      {/* Main Tall "List of Companies" Panel stretching full height to bottom bar */}
      <div
        data-keep-clear="select-company-panel"
        className="flex-1 min-h-0 w-[41.8%] min-w-[420px] max-w-[540px] bg-[#eaf4fb] border-x border-b border-[#5b7a99] flex flex-col overflow-hidden"
      >
        {/* Solid TallyPrime blue header strip */}
        <div className="bg-[#2c65a6] text-white px-2 h-[20px] flex items-center text-[11px] font-normal shrink-0">
          List of Companies
        </div>

        {/* Column Header Row */}
        <div className="px-2 pt-1 pb-2.5 grid grid-cols-[1fr_140px_125px] text-[10.5px] font-normal text-[#111827] shrink-0">
          <span>Data Path/Name</span>
          <span className="text-left">Number</span>
          <span className="text-right">Period</span>
        </div>

        {/* Right-aligned Utility Actions matching authentic TallyPrime EDU */}
        <div className="px-2 pb-1 text-right text-[10.5px] leading-[1.55] text-[#111827] shrink-0">
          <div>Create Company</div>
          <div>Select Remote Company</div>
          <div>Specify Path</div>
        </div>

        {/* Thin horizontal separator rule */}
        <div className="border-t border-[#7a8f9f] shrink-0" />

        {/* Data Path & Up indicator */}
        <div className="px-2 pt-1 pb-0.5 shrink-0">
          <div className="text-[10.5px] font-bold text-[#000000] leading-snug truncate">
            C:\Users\Administrator\Downloads\TallyPrime_Demo
          </div>
          <div className="pl-1.5 pt-0.5 text-[10px] text-[#111827] leading-snug">
            <span className="mr-1 text-[9px]" aria-hidden="true">♦</span>
            Up
          </div>
        </div>

        {/* Scrollable Company Rows filling remaining vertical height */}
        <div className="flex-1 min-h-0 overflow-y-auto pt-0.5 pb-2">
          {companies.length === 0 ? (
            <div className="px-3 py-3 text-[10.5px] text-[#475569]">
              No matching company found.
            </div>
          ) : (
            companies.map((co, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isExpected = co.id === expectedCompanyId;
              const displayNumber = co.number.startsWith('(')
                ? co.number
                : `(${co.number.padStart(6, '0')})`;
              return (
                <button
                  key={co.id}
                  type="button"
                  data-walkthrough-target={
                    isExpected && highlightTarget === 'selectCompanyTarget'
                      ? 'selectCompanyTarget'
                      : undefined
                  }
                  onMouseEnter={() => onHighlightIndexChange(idx)}
                  onClick={() => onSelectCompany(co)}
                  className={`w-full px-2 h-[19px] text-left grid grid-cols-[1fr_140px_125px] items-center text-[10.5px] leading-none cursor-pointer ${
                    isHighlighted
                      ? 'bg-[#ffc017] text-[#000000]'
                      : 'text-[#111827] hover:bg-[#d5e9f7]'
                  } ${
                    isExpected && highlightTarget === 'selectCompanyTarget'
                      ? 'tally-target-active'
                      : ''
                  }`}
                >
                  <span className="truncate pr-2 font-normal">{co.name}</span>
                  <span className="italic tabular-nums text-left font-normal">
                    {displayNumber}
                  </span>
                  <span className="italic tabular-nums text-right font-normal whitespace-nowrap">
                    {formatTallyShortDate(co.period)}
                  </span>
                </button>
              );
            })
          )}
          {/* Subtle Folder row matching screenshot below companies */}
          <div className="px-2 h-[19px] grid grid-cols-[1fr_140px_125px] items-center text-[10.5px] text-[#111827] pointer-events-none">
            <span className="truncate pr-2">10001</span>
            <span className="italic text-left">Folder</span>
            <span />
          </div>
        </div>
      </div>
    </div>
  );
};
