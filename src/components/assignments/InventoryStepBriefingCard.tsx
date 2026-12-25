import React from 'react';
import { AlertTriangle, ArrowRight, Info } from 'lucide-react';
import type {
  CompanyParticulars,
  GodownTaskItem,
  InventoryVoucherItem,
  LedgerTaskItem,
  StockCategoryTaskItem,
  StockGroupTaskItem,
  StockItemTaskItem,
  UnitTaskItem,
} from '../../types/assignments';
import { formatInr } from '../../utils/assignmentsEngine';
import { extractStateFromAddress } from '../../utils/assignmentWalkthrough';

export type InventoryBriefingProps =
  | {
      mode: 'company';
      company: CompanyParticulars;
      code: string;
      title: string;
      scenario: string;
      onContinue: () => void;
    }
  | {
      mode: 'ledger';
      ledger: LedgerTaskItem;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'unit';
      unit: UnitTaskItem;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'stock-group';
      stockGroup: StockGroupTaskItem;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'stock-category';
      stockCategory: StockCategoryTaskItem;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'godown';
      godown: GodownTaskItem;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'stock-item';
      stockItem: StockItemTaskItem;
      hasCategories: boolean;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'voucher';
      tx: InventoryVoucherItem;
      totalTransactions: number;
      code: string;
      onContinue: () => void;
    };

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-5 py-3.5 text-[14.5px]">
      <span className="text-[#6E6E73] font-medium shrink-0">{label}</span>
      <span className="text-[#1C1C1E] font-semibold text-right tabular-nums break-words">
        {value}
      </span>
    </div>
  );
}

export const InventoryStepBriefingCard: React.FC<InventoryBriefingProps> = (props) => {
  const ctaLabel =
    props.mode === 'company'
      ? 'Start Company Creation'
      : props.mode === 'ledger'
        ? 'Create Ledger'
        : props.mode === 'unit'
          ? 'Create Unit'
          : props.mode === 'stock-group'
            ? 'Create Stock Group'
            : props.mode === 'stock-category'
              ? 'Create Stock Category'
              : props.mode === 'godown'
                ? 'Create Godown'
                : props.mode === 'stock-item'
                  ? 'Create Stock Item'
                  : props.tx.entryMode === 'item-invoice'
                    ? `Open ${props.tx.voucherType} (Item Invoice)`
                    : `Open ${props.tx.voucherType} (${props.tx.shortcut})`;

  return (
    <div
      role="region"
      aria-label="Inventory Step Briefing"
      data-keep-clear="step-briefing"
      className="absolute inset-0 z-40 bg-[#F2F2F7] text-[#1C1C1E] overflow-y-auto fluent-scroll flex flex-col"
    >
      <div className="w-full max-w-[700px] mx-auto px-6 py-8 sm:py-11 my-auto flex flex-col gap-5 tp-enter">
        {props.mode === 'company' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73]">
                Step 1 of 4 · Assignment {props.code} · {props.title}
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15]">
                Create Company
              </h2>
              <p className="text-[15px] text-[#6E6E73] leading-relaxed">{props.scenario}</p>
            </header>
            <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
              <DetailRow label="Company Name" value={props.company.name} />
              <DetailRow label="Address" value={props.company.address} />
              <DetailRow label="State" value={extractStateFromAddress(props.company.address)} />
              <DetailRow label="E-Mail" value={props.company.email} />
              <DetailRow label="FY Beginning From" value={`${props.company.fyStartDate} (FY ${props.company.financialYear})`} />
            </div>
          </>
        )}

        {props.mode === 'ledger' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73] tabular-nums">
                Step 2 of 4 · Assignment {props.code} · Ledger {props.index + 1} of {props.total}
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15]">
                {props.ledger.ledgerName}
              </h2>
              <p className="text-[15px] text-[#6E6E73]">
                Go to Gateway of Tally → Create → Ledger and place it under the group below.
              </p>
            </header>
            <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
              <DetailRow label="Name" value={props.ledger.ledgerName} />
              <DetailRow label="Under" value={props.ledger.primaryGroup} />
            </div>
          </>
        )}

        {props.mode === 'unit' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73] tabular-nums">
                Step 3 of 4 · Assignment {props.code} · Unit {props.index + 1} of {props.total}
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15]">
                Create Unit: {props.unit.symbol}
              </h2>
              <p className="text-[15px] text-[#6E6E73]">
                {props.unit.unitType === 'Compound'
                  ? 'Switch Type to Compound to link the larger and smaller oil units.'
                  : 'Create this Simple unit under Inventory Masters → Unit.'}
              </p>
            </header>
            <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
              <DetailRow label="Type" value={props.unit.unitType} />
              {props.unit.unitType === 'Simple' ? (
                <>
                  <DetailRow label="Symbol" value={props.unit.symbol} />
                  <DetailRow label="Formal Name" value={props.unit.formalName} />
                  {props.unit.uqc && <DetailRow label="UQC" value={props.unit.uqc} />}
                  <DetailRow label="Decimal Places" value={String(props.unit.decimalPlaces)} />
                </>
              ) : (
                <>
                  <DetailRow label="First Unit" value={props.unit.firstUnit ?? ''} />
                  <DetailRow label="Conversion" value={String(props.unit.conversion ?? '')} />
                  <DetailRow label="Second Unit" value={props.unit.secondUnit ?? ''} />
                </>
              )}
            </div>
          </>
        )}

        {props.mode === 'stock-group' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73] tabular-nums">
                Step 3 of 4 · Assignment {props.code} · Stock Group {props.index + 1} of {props.total}
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15]">
                {props.stockGroup.name}
              </h2>
              <p className="text-[15px] text-[#6E6E73]">
                Create this Stock Group under Inventory Masters → Stock Group.
              </p>
            </header>
            <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
              <DetailRow label="Name" value={props.stockGroup.name} />
              <DetailRow label="Under" value={props.stockGroup.under} />
              <DetailRow label="Should quantities be added" value={props.stockGroup.addQuantities ? 'Yes' : 'No'} />
            </div>
          </>
        )}

        {props.mode === 'stock-category' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73] tabular-nums">
                Step 3 of 4 · Assignment {props.code} · Stock Category {props.index + 1} of {props.total}
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15]">
                {props.stockCategory.name}
              </h2>
              <p className="text-[15px] text-[#6E6E73]">
                Create this Stock Category under Inventory Masters → Stock Category.
              </p>
            </header>
            <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
              <DetailRow label="Name" value={props.stockCategory.name} />
              <DetailRow label="Under" value={props.stockCategory.under} />
            </div>
          </>
        )}

        {props.mode === 'godown' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73] tabular-nums">
                Step 3 of 4 · Assignment {props.code} · Godown {props.index + 1} of {props.total}
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15]">
                {props.godown.name}
              </h2>
              <p className="text-[15px] text-[#6E6E73]">
                Create this storage location under Inventory Masters → Godown.
              </p>
            </header>
            <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
              <DetailRow label="Name" value={props.godown.name} />
              <DetailRow label="Under" value={props.godown.under} />
            </div>
          </>
        )}

        {props.mode === 'stock-item' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73] tabular-nums">
                Step 3 of 4 · Assignment {props.code} · Stock Item {props.index + 1} of {props.total}
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15]">
                {props.stockItem.name}
              </h2>
              <p className="text-[15px] text-[#6E6E73]">
                Link this Stock Item to its exact Group{props.hasCategories ? ', Category,' : ''} and Unit.
              </p>
            </header>
            <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
              <DetailRow label="Name" value={props.stockItem.name} />
              <DetailRow label="Under (Group)" value={props.stockItem.underGroup} />
              {props.hasCategories && (
                <DetailRow label="Category" value={props.stockItem.category ?? 'Not Applicable'} />
              )}
              <DetailRow label="Units" value={props.stockItem.unit} />
            </div>
          </>
        )}

        {props.mode === 'voucher' && (
          <>
            <header className="space-y-1.5">
              <p className="text-[13px] font-medium text-[#6E6E73] tabular-nums">
                Step 4 of 4 · Assignment {props.code} · Voucher {props.tx.order} of {props.totalTransactions} · {props.tx.date}
              </p>
              <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] leading-[1.2]">
                {props.tx.description}
              </h2>
              <p className="text-[14.5px] text-[#6E6E73]">
                Use <strong>{props.tx.voucherType} ({props.tx.shortcut})</strong>
                {props.tx.entryMode === 'item-invoice'
                  ? ' in Item Invoice mode.'
                  : ' in Accounting Voucher mode.'}
              </p>
            </header>

            {props.tx.entryMode === 'item-invoice' ? (
              <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] overflow-hidden">
                <div className="divide-y divide-[rgba(60,60,67,0.10)]">
                  <DetailRow label="Party A/c name" value={props.tx.partyLedger ?? ''} />
                  <DetailRow
                    label={
                      props.tx.voucherType === 'Purchase' || props.tx.voucherType === 'Debit Note'
                        ? 'Purchase ledger'
                        : 'Sales ledger'
                    }
                    value={props.tx.accountingLedger ?? ''}
                  />
                  <DetailRow label="Invoice Total" value={`₹${formatInr(props.tx.invoiceTotal ?? 0)}`} />
                </div>
                <div className="border-t border-[rgba(60,60,67,0.12)] bg-[#F9F9FB] px-5 py-3">
                  <div className="text-[12px] font-semibold text-[#6E6E73] mb-2">
                    Items to Enter
                  </div>
                  <div className="space-y-2">
                    {(props.tx.items ?? []).map((item, i) => (
                      <div key={`${item.itemName}-${i}`} className="text-[13.5px]">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold text-[#1C1C1E]">{item.itemName}</span>
                          <span className="tabular-nums text-[#3A3A3C]">
                            {item.quantity} {item.unit} × ₹{formatInr(item.rate)} ={' '}
                            <strong>₹{formatInr(item.amount)}</strong>
                          </span>
                        </div>
                        {item.godownAllocations && item.godownAllocations.length > 0 && (
                          <div className="text-[12px] text-[#0969E8] mt-0.5">
                            Godown:{' '}
                            {item.godownAllocations
                              .map((g) => `${g.godown} (${g.quantity} ${item.unit})`)
                              .join(' · ')}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
                {(props.tx.debitLines ?? []).map((l, i) => (
                  <DetailRow key={`dr-${i}`} label={`Dr · ${l.ledger}`} value={`₹${formatInr(l.amount)}`} />
                ))}
                {(props.tx.creditLines ?? []).map((l, i) => (
                  <DetailRow key={`cr-${i}`} label={`Cr · ${l.ledger}`} value={`₹${formatInr(l.amount)}`} />
                ))}
              </div>
            )}

            {props.tx.note && (
              <div
                className={`rounded-[12px] px-4 py-3 text-[13.5px] leading-snug flex items-start gap-2.5 border ${
                  props.tx.noteTone === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-blue-50/80 border-blue-200 text-[#0B2342]'
                }`}
              >
                {props.tx.noteTone === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
                ) : (
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#0969E8]" aria-hidden="true" />
                )}
                <span>{props.tx.note}</span>
              </div>
            )}
          </>
        )}

        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={props.onContinue}
            className="h-[44px] px-6 rounded-[12px] bg-[#007AFF] hover:bg-[#0066D6] text-white text-[15px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
