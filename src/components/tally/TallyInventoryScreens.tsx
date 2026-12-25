import React, { useMemo } from 'react';
import { TallyDimmedGatewayBackdrop } from './TallyGatewayScreen';
import { TallyRightListPanel } from './TallyRightListPanel';

function tallyInputClass(active: boolean, highlighted: boolean): string {
  return `px-1 h-[19px] text-[11px] font-bold text-[#111827] outline-none border ${
    highlighted
      ? 'bg-[#fdf2c6] border-[#2c649c] tally-target-active'
      : active
        ? 'bg-[#fdf2c6] border-[#2c649c]'
        : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
  }`;
}

/* ============================================================================
 * 1. Stock Group Creation (matches real TallyPrime screenshot)
 * ============================================================================ */

export interface TallyStockGroupCreationProps {
  companyName?: string;
  financialYear?: string;
  formState: {
    name: string;
    alias: string;
    under: string;
    addQuantities: 'Yes' | 'No';
  };
  groupOptions: readonly string[];
  activeField?: 'sgName' | 'sgUnder' | 'sgAddQty';
  highlightTarget?: string;
  openList: boolean;
  searchQuery: string;
  highlightedIndex: number;
  onFieldChange: (key: 'name' | 'alias' | 'under' | 'addQuantities', value: string) => void;
  onFieldFocus: (field: 'sgName' | 'sgUnder' | 'sgAddQty') => void;
  onOpenList: () => void;
  onCloseList: () => void;
  onSearchChange: (q: string) => void;
  onHighlightIndexChange: (idx: number) => void;
  onSelectGroup: (value: string) => void;
}

export const TallyStockGroupCreationScreen: React.FC<TallyStockGroupCreationProps> = ({
  companyName,
  financialYear,
  formState,
  groupOptions,
  activeField,
  highlightTarget,
  openList,
  searchQuery,
  highlightedIndex,
  onFieldChange,
  onFieldFocus,
  onOpenList,
  onCloseList,
  onSearchChange,
  onHighlightIndexChange,
  onSelectGroup,
}) => {
  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div
        data-keep-clear="stock-group-panel"
        className="relative z-10 w-[45%] min-w-[380px] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[10.5px] text-[#111827] px-3 pt-2 pb-5"
      >
        <div className="space-y-0.5 pb-6">
          <div className="flex items-center">
            <label htmlFor="sg-name" className="w-[16%]">Name</label>
            <span className="mr-1">:</span>
            <input
              id="sg-name"
              data-walkthrough-target="sgName"
              type="text"
              value={formState.name}
              autoFocus
              onFocus={() => onFieldFocus('sgName')}
              onChange={(e) => onFieldChange('name', e.target.value)}
              className={`flex-1 min-w-0 ${tallyInputClass(activeField === 'sgName', highlightTarget === 'sgName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#475569]">
            <label htmlFor="sg-alias" className="w-[16%]">(alias)</label>
            <span className="mr-1">:</span>
            <input
              id="sg-alias"
              type="text"
              value={formState.alias}
              onChange={(e) => onFieldChange('alias', e.target.value)}
              className="flex-1 min-w-0 italic px-1 h-[19px] text-[10.5px] outline-none border border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]"
            />
          </div>
        </div>

        <div className="space-y-2 pb-5">
          <div className="flex items-center">
            <label htmlFor="sg-under" className="w-[16%]">Under</label>
            <span className="mr-1">:</span>
            <button
              id="sg-under"
              data-walkthrough-target="sgUnder"
              type="button"
              onClick={onOpenList}
              onFocus={() => onFieldFocus('sgUnder')}
              className={`flex-1 text-left cursor-pointer ${tallyInputClass(activeField === 'sgUnder' || openList, highlightTarget === 'sgUnder')}`}
            >
              {formState.under ? `♦ ${formState.under}` : ''}
            </button>
          </div>
          <div className="flex items-center">
            <span className="w-[46%]">Should quantities of items be added</span>
            <span className="mr-1">:</span>
            <button
              type="button"
              onFocus={() => onFieldFocus('sgAddQty')}
              onClick={() => onFieldChange('addQuantities', formState.addQuantities === 'Yes' ? 'No' : 'Yes')}
              className={`w-[38px] text-left cursor-pointer ${tallyInputClass(activeField === 'sgAddQty', false)}`}
            >
              {formState.addQuantities}
            </button>
          </div>
        </div>

        {/* Authentic TallyPrime Statutory Details block */}
        <div className="pt-2 border-t border-[#e2e8f0] space-y-2 text-[10px] text-[#334155]">
          <div className="font-bold text-[#111827]">Statutory Details</div>
          <div className="space-y-0.5 pl-0.5">
            <div className="font-bold text-[#111827]">HSN/SAC &amp; Related Details</div>
            <div className="flex"><span className="w-[40%]">HSN/SAC Details</span><span className="mr-1">:</span><span className="font-semibold">As per Company/Stock Group</span></div>
            <div className="flex text-[#64748b]"><span className="w-[40%]">Source of details</span><span className="mr-1">:</span><span>Not Available</span></div>
          </div>
          <div className="space-y-0.5 pl-0.5 pt-1">
            <div className="font-bold text-[#111827]">GST Rate &amp; Related Details</div>
            <div className="flex"><span className="w-[40%]">GST Rate Details</span><span className="mr-1">:</span><span className="font-semibold">As per Company/Stock Group</span></div>
            <div className="flex text-[#64748b]"><span className="w-[40%]">Taxability Type</span><span className="mr-1">:</span><span>—</span></div>
            <div className="flex text-[#64748b]"><span className="w-[40%]">IGST / CGST / SGST</span><span className="mr-1">:</span><span className="tabular-nums">0 % / 0 % / 0 %</span></div>
          </div>
        </div>
      </div>

      {openList && (
        <TallyRightListPanel
          title="List of Groups"
          options={groupOptions}
          highlightedIndex={highlightedIndex}
          selectedValue={formState.under}
          searchQuery={searchQuery}
          diamondValues={['Primary']}
          utilityLinks={['Create']}
          onSearchChange={onSearchChange}
          onHighlightIndexChange={onHighlightIndexChange}
          onSelect={onSelectGroup}
          onClose={onCloseList}
        />
      )}
    </div>
  );
};

/* ============================================================================
 * 2. Stock Category Creation (matches real TallyPrime screenshot)
 * ============================================================================ */

export interface TallyStockCategoryCreationProps {
  companyName?: string;
  financialYear?: string;
  formState: {
    name: string;
    alias: string;
    under: string;
  };
  categoryOptions: readonly string[];
  activeField?: 'scName' | 'scUnder';
  highlightTarget?: string;
  openList: boolean;
  searchQuery: string;
  highlightedIndex: number;
  onFieldChange: (key: 'name' | 'alias' | 'under', value: string) => void;
  onFieldFocus: (field: 'scName' | 'scUnder') => void;
  onOpenList: () => void;
  onCloseList: () => void;
  onSearchChange: (q: string) => void;
  onHighlightIndexChange: (idx: number) => void;
  onSelectCategory: (value: string) => void;
}

export const TallyStockCategoryCreationScreen: React.FC<TallyStockCategoryCreationProps> = ({
  companyName,
  financialYear,
  formState,
  categoryOptions,
  activeField,
  highlightTarget,
  openList,
  searchQuery,
  highlightedIndex,
  onFieldChange,
  onFieldFocus,
  onOpenList,
  onCloseList,
  onSearchChange,
  onHighlightIndexChange,
  onSelectCategory,
}) => {
  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div
        data-keep-clear="stock-category-panel"
        className="relative z-10 w-[29%] min-w-[280px] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[10.5px] text-[#111827] px-2.5 pt-2 pb-5"
      >
        <div className="space-y-0.5 pb-6">
          <div className="flex items-center">
            <label htmlFor="sc-name" className="w-[22%]">Name</label>
            <span className="mr-1">:</span>
            <input
              id="sc-name"
              data-walkthrough-target="scName"
              type="text"
              value={formState.name}
              autoFocus
              onFocus={() => onFieldFocus('scName')}
              onChange={(e) => onFieldChange('name', e.target.value)}
              className={`flex-1 min-w-0 ${tallyInputClass(activeField === 'scName', highlightTarget === 'scName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#475569]">
            <label htmlFor="sc-alias" className="w-[22%]">(alias)</label>
            <span className="mr-1">:</span>
            <input
              id="sc-alias"
              type="text"
              value={formState.alias}
              onChange={(e) => onFieldChange('alias', e.target.value)}
              className="flex-1 min-w-0 italic px-1 h-[19px] text-[10.5px] outline-none border border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]"
            />
          </div>
        </div>

        <div className="flex items-center">
          <label htmlFor="sc-under" className="w-[22%]">Under</label>
          <span className="mr-1">:</span>
          <button
            id="sc-under"
            data-walkthrough-target="scUnder"
            type="button"
            onClick={onOpenList}
            onFocus={() => onFieldFocus('scUnder')}
            className={`flex-1 text-left cursor-pointer ${tallyInputClass(activeField === 'scUnder' || openList, highlightTarget === 'scUnder')}`}
          >
            {formState.under === 'Primary' ? '♦ Primary' : formState.under}
          </button>
        </div>
      </div>

      {openList && (
        <TallyRightListPanel
          title="List of Categories"
          options={categoryOptions}
          highlightedIndex={highlightedIndex}
          selectedValue={formState.under}
          searchQuery={searchQuery}
          diamondValues={['Primary']}
          utilityLinks={['Create']}
          onSearchChange={onSearchChange}
          onHighlightIndexChange={onHighlightIndexChange}
          onSelect={onSelectCategory}
          onClose={onCloseList}
        />
      )}
    </div>
  );
};

/* ============================================================================
 * 3. Unit Creation — Simple & Compound (matches real TallyPrime screenshot)
 * ============================================================================ */

export interface TallyUnitCreationProps {
  companyName?: string;
  financialYear?: string;
  formState: {
    unitType: 'Simple' | 'Compound';
    symbol: string;
    formalName: string;
    uqc: string;
    decimalPlaces: string;
    firstUnit: string;
    conversion: string;
    secondUnit: string;
  };
  simpleUnitOptions: readonly string[];
  activeField?: string;
  highlightTarget?: string;
  openListKey: 'firstUnit' | 'secondUnit' | null;
  searchQuery: string;
  highlightedIndex: number;
  onFieldChange: (key: keyof TallyUnitCreationProps['formState'], value: string) => void;
  onFieldFocus: (field: string) => void;
  onOpenList: (key: 'firstUnit' | 'secondUnit') => void;
  onCloseList: () => void;
  onSearchChange: (q: string) => void;
  onHighlightIndexChange: (idx: number) => void;
  onSelectUnitOption: (key: 'firstUnit' | 'secondUnit', value: string) => void;
}

export const TallyUnitCreationScreen: React.FC<TallyUnitCreationProps> = ({
  companyName,
  financialYear,
  formState,
  simpleUnitOptions,
  activeField,
  highlightTarget,
  openListKey,
  searchQuery,
  highlightedIndex,
  onFieldChange,
  onFieldFocus,
  onOpenList,
  onCloseList,
  onSearchChange,
  onHighlightIndexChange,
  onSelectUnitOption,
}) => {
  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div
        data-keep-clear="unit-panel"
        className="relative z-10 w-[33%] min-w-[300px] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[10.5px] text-[#111827] px-2.5 pt-2 pb-5 space-y-1.5"
      >
        {/* Type selector: Simple / Compound */}
        <div className="flex items-center pb-1">
          <label htmlFor="unit-type" className="w-[46%]">Type</label>
          <span className="mr-1">:</span>
          <select
            id="unit-type"
            data-walkthrough-target="unitType"
            value={formState.unitType}
            onFocus={() => onFieldFocus('unitType')}
            onChange={(e) => onFieldChange('unitType', e.target.value)}
            className={`flex-1 min-w-0 cursor-pointer ${tallyInputClass(activeField === 'unitType', highlightTarget === 'unitType')}`}
          >
            <option value="Simple">Simple</option>
            <option value="Compound">Compound</option>
          </select>
        </div>

        {formState.unitType === 'Simple' ? (
          <>
            <div className="flex items-center">
              <label htmlFor="unit-symbol" className="w-[46%]">Symbol</label>
              <span className="mr-1">:</span>
              <input
                id="unit-symbol"
                data-walkthrough-target="unitSymbol"
                type="text"
                value={formState.symbol}
                autoFocus
                onFocus={() => onFieldFocus('symbol')}
                onChange={(e) => onFieldChange('symbol', e.target.value)}
                className={`flex-1 min-w-0 ${tallyInputClass(activeField === 'symbol', highlightTarget === 'unitSymbol')}`}
              />
            </div>
            <div className="flex items-center">
              <label htmlFor="unit-formal" className="w-[46%]">Formal name</label>
              <span className="mr-1">:</span>
              <input
                id="unit-formal"
                data-walkthrough-target="unitFormal"
                type="text"
                value={formState.formalName}
                onFocus={() => onFieldFocus('formalName')}
                onChange={(e) => onFieldChange('formalName', e.target.value)}
                className={`flex-1 min-w-0 ${tallyInputClass(activeField === 'formalName', highlightTarget === 'unitFormal')}`}
              />
            </div>
            <div className="flex items-center">
              <label htmlFor="unit-uqc" className="w-[46%]">Unit Quantity Code (UQC)</label>
              <span className="mr-1">:</span>
              <input
                id="unit-uqc"
                type="text"
                value={formState.uqc}
                placeholder="Not Applicable"
                onFocus={() => onFieldFocus('uqc')}
                onChange={(e) => onFieldChange('uqc', e.target.value)}
                className={`flex-1 min-w-0 font-normal ${tallyInputClass(activeField === 'uqc', false)}`}
              />
            </div>
            <div className="flex items-center">
              <label htmlFor="unit-decimals" className="w-[46%]">Number of decimal places</label>
              <span className="mr-1">:</span>
              <input
                id="unit-decimals"
                data-walkthrough-target="unitDecimals"
                type="number"
                min={0}
                max={4}
                value={formState.decimalPlaces}
                onFocus={() => onFieldFocus('decimalPlaces')}
                onChange={(e) => onFieldChange('decimalPlaces', e.target.value)}
                className={`w-[54px] tabular-nums ${tallyInputClass(activeField === 'decimalPlaces', highlightTarget === 'unitDecimals')}`}
              />
            </div>
          </>
        ) : (
          <div className="pt-2 space-y-1.5">
            <div className="text-[10px] font-semibold text-[#475569] pb-0.5">
              Units with Multiple Conversion
            </div>
            <div className="flex items-center">
              <label htmlFor="unit-first" className="w-[46%]">First unit</label>
              <span className="mr-1">:</span>
              <button
                id="unit-first"
                data-walkthrough-target="unitFirst"
                type="button"
                onClick={() => onOpenList('firstUnit')}
                onFocus={() => onFieldFocus('firstUnit')}
                className={`flex-1 text-left cursor-pointer ${tallyInputClass(activeField === 'firstUnit' || openListKey === 'firstUnit', highlightTarget === 'unitFirst')}`}
              >
                {formState.firstUnit || '—'}
              </button>
            </div>
            <div className="flex items-center">
              <label htmlFor="unit-conv" className="w-[46%]">Conversion</label>
              <span className="mr-1">:</span>
              <input
                id="unit-conv"
                data-walkthrough-target="unitConv"
                type="number"
                min={1}
                value={formState.conversion}
                onFocus={() => onFieldFocus('conversion')}
                onChange={(e) => onFieldChange('conversion', e.target.value)}
                className={`w-[80px] tabular-nums ${tallyInputClass(activeField === 'conversion', highlightTarget === 'unitConv')}`}
              />
            </div>
            <div className="flex items-center">
              <label htmlFor="unit-second" className="w-[46%]">Second unit</label>
              <span className="mr-1">:</span>
              <button
                id="unit-second"
                data-walkthrough-target="unitSecond"
                type="button"
                onClick={() => onOpenList('secondUnit')}
                onFocus={() => onFieldFocus('secondUnit')}
                className={`flex-1 text-left cursor-pointer ${tallyInputClass(activeField === 'secondUnit' || openListKey === 'secondUnit', highlightTarget === 'unitSecond')}`}
              >
                {formState.secondUnit || '—'}
              </button>
            </div>
            <div className="mt-2 pt-2 border-t border-[#e2e8f0] text-[10.5px] font-semibold text-[#1e3a8a]">
              Preview:{' '}
              {formState.firstUnit && formState.conversion && formState.secondUnit
                ? `1 ${formState.firstUnit} of ${formState.conversion} ${formState.secondUnit}`
                : 'Select first unit, conversion, and second unit'}
            </div>
          </div>
        )}
      </div>

      {openListKey && (
        <TallyRightListPanel
          title="Units"
          options={simpleUnitOptions}
          highlightedIndex={highlightedIndex}
          selectedValue={openListKey === 'firstUnit' ? formState.firstUnit : formState.secondUnit}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onHighlightIndexChange={onHighlightIndexChange}
          onSelect={(val) => onSelectUnitOption(openListKey, val)}
          onClose={onCloseList}
        />
      )}
    </div>
  );
};

/* ============================================================================
 * 4. Godown Creation (matches real TallyPrime screenshot)
 * ============================================================================ */

export interface TallyGodownCreationProps {
  companyName?: string;
  financialYear?: string;
  highlightTarget?: string;
  formState: {
    name: string;
    alias: string;
    under: string;
  };
  onFieldChange: (key: 'name' | 'alias' | 'under', value: string) => void;
}

export const TallyGodownCreationScreen: React.FC<TallyGodownCreationProps> = ({
  companyName,
  financialYear,
  highlightTarget,
  formState,
  onFieldChange,
}) => {
  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div
        data-keep-clear="godown-panel"
        className="relative z-10 w-[29%] min-w-[270px] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[10.5px] text-[#111827] px-2.5 pt-2 pb-5"
      >
        <div className="space-y-0.5 pb-6">
          <div className="flex items-center">
            <label htmlFor="gd-name" className="w-[22%]">Name</label>
            <span className="mr-1">:</span>
            <input
              id="gd-name"
              data-walkthrough-target="gdName"
              type="text"
              value={formState.name}
              autoFocus
              onChange={(e) => onFieldChange('name', e.target.value)}
              className={`flex-1 min-w-0 ${tallyInputClass(true, highlightTarget === 'gdName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#475569]">
            <label htmlFor="gd-alias" className="w-[22%]">(alias)</label>
            <span className="mr-1">:</span>
            <input
              id="gd-alias"
              type="text"
              value={formState.alias}
              onChange={(e) => onFieldChange('alias', e.target.value)}
              className="flex-1 min-w-0 italic px-1 h-[19px] text-[10.5px] outline-none border border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]"
            />
          </div>
        </div>
        <div className="flex items-center">
          <span className="w-[22%]">Under</span>
          <span className="mr-1">:</span>
          <span className="font-bold">♦ {formState.under || 'Primary'}</span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. Stock Item Creation (matches real TallyPrime two-column screenshot)
 * ============================================================================ */

export interface TallyStockItemCreationProps {
  companyName?: string;
  financialYear?: string;
  hasCategories: boolean;
  formState: {
    name: string;
    alias: string;
    underGroup: string;
    category: string;
    unit: string;
  };
  groupOptions: readonly string[];
  categoryOptions: readonly string[];
  unitOptions: readonly string[];
  activeField?: 'siName' | 'siUnder' | 'siCategory' | 'siUnit';
  highlightTarget?: string;
  openListKey: 'underGroup' | 'category' | 'unit' | null;
  searchQuery: string;
  highlightedIndex: number;
  onFieldChange: (key: keyof TallyStockItemCreationProps['formState'], value: string) => void;
  onFieldFocus: (field: 'siName' | 'siUnder' | 'siCategory' | 'siUnit') => void;
  onOpenList: (key: 'underGroup' | 'category' | 'unit') => void;
  onCloseList: () => void;
  onSearchChange: (q: string) => void;
  onHighlightIndexChange: (idx: number) => void;
  onSelectListValue: (key: 'underGroup' | 'category' | 'unit', value: string) => void;
}

export const TallyStockItemCreationScreen: React.FC<TallyStockItemCreationProps> = ({
  companyName,
  financialYear,
  hasCategories,
  formState,
  groupOptions,
  categoryOptions,
  unitOptions,
  activeField,
  highlightTarget,
  openListKey,
  searchQuery,
  highlightedIndex,
  onFieldChange,
  onFieldFocus,
  onOpenList,
  onCloseList,
  onSearchChange,
  onHighlightIndexChange,
  onSelectListValue,
}) => {
  const activeList = useMemo(() => {
    if (openListKey === 'underGroup') {
      return {
        title: 'List of Groups',
        options: groupOptions,
        selected: formState.underGroup,
        diamonds: ['Primary'],
      };
    }
    if (openListKey === 'category') {
      return {
        title: 'List of Categories',
        options: categoryOptions,
        selected: formState.category,
        diamonds: ['Not Applicable'],
      };
    }
    if (openListKey === 'unit') {
      return {
        title: 'Units',
        options: unitOptions,
        selected: formState.unit,
        diamonds: ['Not Applicable'],
      };
    }
    return null;
  }, [openListKey, groupOptions, categoryOptions, unitOptions, formState]);

  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop companyName={companyName} financialYear={financialYear} />

      <div
        data-keep-clear="stock-item-panel"
        className="relative z-10 w-[68%] min-w-[540px] max-w-[760px] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm text-[10.5px] text-[#111827] flex flex-col"
      >
        {/* Top Name / Alias strip */}
        <div className="px-3 pt-2 pb-4 border-b border-[#cbd5e1]/80 space-y-0.5">
          <div className="flex items-center max-w-[440px]">
            <label htmlFor="si-name" className="w-[22%]">Name</label>
            <span className="mr-1">:</span>
            <input
              id="si-name"
              data-walkthrough-target="siName"
              type="text"
              value={formState.name}
              autoFocus
              onFocus={() => onFieldFocus('siName')}
              onChange={(e) => onFieldChange('name', e.target.value)}
              className={`flex-1 min-w-0 ${tallyInputClass(activeField === 'siName', highlightTarget === 'siName')}`}
            />
          </div>
          <div className="flex items-center italic text-[#475569] max-w-[440px]">
            <label htmlFor="si-alias" className="w-[22%]">(alias)</label>
            <span className="mr-1">:</span>
            <input
              id="si-alias"
              type="text"
              value={formState.alias}
              onChange={(e) => onFieldChange('alias', e.target.value)}
              className="flex-1 min-w-0 italic px-1 h-[19px] text-[10.5px] outline-none border border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]"
            />
          </div>
        </div>

        {/* Two-column body matching screenshot */}
        <div className="grid grid-cols-[44%_56%] divide-x divide-[#cbd5e1]/80 min-h-[210px]">
          <div className="px-3 py-3 space-y-2">
            <div className="flex items-center">
              <label htmlFor="si-under" className="w-[34%]">Under</label>
              <span className="mr-1">:</span>
              <button
                id="si-under"
                data-walkthrough-target="siUnder"
                type="button"
                onClick={() => onOpenList('underGroup')}
                onFocus={() => onFieldFocus('siUnder')}
                className={`flex-1 text-left cursor-pointer ${tallyInputClass(activeField === 'siUnder' || openListKey === 'underGroup', highlightTarget === 'siUnder')}`}
              >
                {formState.underGroup === 'Primary' ? '♦ Primary' : formState.underGroup || 'Select...'}
              </button>
            </div>

            {hasCategories && (
              <div className="flex items-center">
                <label htmlFor="si-cat" className="w-[34%]">Category</label>
                <span className="mr-1">:</span>
                <button
                  id="si-cat"
                  data-walkthrough-target="siCategory"
                  type="button"
                  onClick={() => onOpenList('category')}
                  onFocus={() => onFieldFocus('siCategory')}
                  className={`flex-1 text-left cursor-pointer ${tallyInputClass(activeField === 'siCategory' || openListKey === 'category', highlightTarget === 'siCategory')}`}
                >
                  {formState.category === 'Not Applicable'
                    ? '♦ Not Applicable'
                    : formState.category || 'Select...'}
                </button>
              </div>
            )}

            <div className="flex items-center">
              <label htmlFor="si-unit" className="w-[34%]">Units</label>
              <span className="mr-1">:</span>
              <button
                id="si-unit"
                data-walkthrough-target="siUnit"
                type="button"
                onClick={() => onOpenList('unit')}
                onFocus={() => onFieldFocus('siUnit')}
                className={`flex-1 text-left cursor-pointer ${tallyInputClass(activeField === 'siUnit' || openListKey === 'unit', highlightTarget === 'siUnit')}`}
              >
                {formState.unit ? formState.unit : '♦ Not Applicable'}
              </button>
            </div>

            <div className="pt-3 space-y-1 text-[10px] text-[#475569]">
              <div className="font-bold text-[#111827] underline">Additional Details</div>
              <div className="flex"><span className="w-[56%]">Maintain in batches</span><span className="mr-1">:</span><span className="font-semibold text-[#111827]">No</span></div>
              <div className="flex"><span className="w-[56%]">Enable cost tracking</span><span className="mr-1">:</span><span className="font-semibold text-[#111827]">No</span></div>
            </div>
          </div>

          <div className="px-3 py-3 space-y-2 text-[10px] text-[#334155]">
            <div className="font-bold text-[#111827] underline">Statutory Details</div>
            <div className="flex"><span className="w-[46%]">GST applicability</span><span className="mr-1">:</span><span className="font-semibold text-[#111827]">♦ Applicable</span></div>
            <div className="flex"><span className="w-[46%]">HSN/SAC Details</span><span className="mr-1">:</span><span>As per Company/Stock Group</span></div>
            <div className="flex"><span className="w-[46%]">GST Rate Details</span><span className="mr-1">:</span><span>As per Company/Stock Group</span></div>
            <div className="flex"><span className="w-[46%]">Type of Supply</span><span className="mr-1">:</span><span className="font-semibold text-[#111827]">Goods</span></div>
            <div className="flex"><span className="w-[46%]">Set/Alter MRP details</span><span className="mr-1">:</span><span className="font-semibold text-[#111827]">No</span></div>
          </div>
        </div>

        {/* Opening Balance footer row */}
        <div className="border-t border-[#cbd5e1]/80 px-4 py-2 flex items-end justify-center gap-6 text-[10px] text-[#334155]">
          <span className="font-semibold">Opening Balance :</span>
          <div className="flex flex-col items-center w-20"><span className="font-bold">Quantity</span><span className="h-[14px] text-[#94a3b8]">—</span></div>
          <div className="flex flex-col items-center w-16"><span className="font-bold">Rate</span><span className="h-[14px] text-[#94a3b8]">—</span></div>
          <div className="flex flex-col items-center w-10"><span className="font-bold">per</span><span className="h-[14px] text-[#94a3b8]">{formState.unit || '—'}</span></div>
          <div className="flex flex-col items-center w-24"><span className="font-bold">Value</span><span className="h-[14px] text-[#94a3b8]">—</span></div>
        </div>
      </div>

      {openListKey && activeList && (
        <TallyRightListPanel
          title={activeList.title}
          options={activeList.options}
          highlightedIndex={highlightedIndex}
          selectedValue={activeList.selected}
          searchQuery={searchQuery}
          diamondValues={activeList.diamonds}
          utilityLinks={['Create']}
          onSearchChange={onSearchChange}
          onHighlightIndexChange={onHighlightIndexChange}
          onSelect={(val) => onSelectListValue(openListKey, val)}
          onClose={onCloseList}
        />
      )}
    </div>
  );
};
