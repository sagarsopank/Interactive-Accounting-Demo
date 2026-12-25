import React from 'react';
import { ArrowRight, Info } from 'lucide-react';
import type {
  CompanyParticulars,
  GodownTaskItem,
  OrderLedgerTaskItem,
  OrderVoucherTaskItem,
  StockGroupTaskItem,
  StockItemTaskItem,
  UnitTaskItem,
  VoucherTypeAlterTask,
} from '../../types/assignments';
import { formatInr } from '../../utils/assignmentsEngine';

export type OrderBriefingProps =
  | {
      mode: 'company';
      company: CompanyParticulars;
      code: string;
      title: string;
      scenario: string;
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
      mode: 'unit';
      unit: UnitTaskItem;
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
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'voucher-type';
      vt: VoucherTypeAlterTask;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'ledger';
      ledger: OrderLedgerTaskItem;
      index: number;
      total: number;
      code: string;
      onContinue: () => void;
    }
  | {
      mode: 'voucher';
      tx: OrderVoucherTaskItem;
      totalTransactions: number;
      code: string;
      onContinue: () => void;
    };

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-5 py-3 text-[14px]">
      <span className="text-[#6E6E73] font-medium shrink-0">{label}</span>
      <span className="text-[#1C1C1E] font-semibold text-right tabular-nums break-words">
        {value}
      </span>
    </div>
  );
}

export const OrderVouchersBriefingCard: React.FC<OrderBriefingProps> = (props) => {
  const ctaLabel =
    props.mode === 'company'
      ? 'Start Company Creation'
      : props.mode === 'stock-group'
        ? 'Create Stock Group'
        : props.mode === 'unit'
          ? 'Create Unit'
          : props.mode === 'godown'
            ? 'Create Godown'
            : props.mode === 'stock-item'
              ? 'Create Stock Item'
              : props.mode === 'voucher-type'
                ? `Alter ${props.vt.name}`
                : props.mode === 'ledger'
                  ? props.ledger.isAlterExisting
                    ? `Alter ${props.ledger.ledgerName}`
                    : 'Create Ledger'
                  : `Open ${props.tx.voucherType} (${props.tx.shortcut})`;

  const stepMeta =
    props.mode === 'company'
      ? `Assignment ${props.code} · Step 1 of 5 · Company Creation`
      : props.mode === 'stock-group'
        ? `Assignment ${props.code} · Step 2 of 5 · Stock Group ${props.index + 1}/${props.total}`
        : props.mode === 'unit'
          ? `Assignment ${props.code} · Step 2 of 5 · Unit ${props.index + 1}/${props.total}`
          : props.mode === 'godown'
            ? `Assignment ${props.code} · Step 2 of 5 · Godown ${props.index + 1}/${props.total}`
            : props.mode === 'stock-item'
              ? `Assignment ${props.code} · Step 2 of 5 · Stock Item ${props.index + 1}/${props.total}`
              : props.mode === 'voucher-type'
                ? `Assignment ${props.code} · Step 3 of 5 · Voucher Type ${props.index + 1}/${props.total}`
                : props.mode === 'ledger'
                  ? `Assignment ${props.code} · Step 4 of 5 · Ledger ${props.index + 1}/${props.total}`
                  : `Assignment ${props.code} · Step 5 of 5 · Voucher ${props.tx.order}/${props.totalTransactions}`;

  const heading =
    props.mode === 'company'
      ? props.title
      : props.mode === 'stock-group'
        ? props.stockGroup.name
        : props.mode === 'unit'
          ? `${props.unit.symbol} (${props.unit.formalName})`
          : props.mode === 'godown'
            ? props.godown.name
            : props.mode === 'stock-item'
              ? props.stockItem.name
              : props.mode === 'voucher-type'
                ? `Alter ${props.vt.name}`
                : props.mode === 'ledger'
                  ? props.ledger.ledgerName
                  : props.tx.description;

  return (
    <div
      role="region"
      aria-label="Order Vouchers Step Briefing"
      data-keep-clear="step-briefing"
      className="absolute inset-0 z-40 bg-[#F2F2F7] text-[#1C1C1E] overflow-y-auto fluent-scroll flex flex-col"
    >
      <div className="w-full max-w-[680px] mx-auto px-6 py-7 my-auto flex flex-col gap-4 tp-enter">
        <div className="space-y-1">
          <p className="text-[12.5px] font-semibold text-[#007AFF]">{stepMeta}</p>
          <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] leading-snug text-[#1C1C1E]">
            {heading}
          </h2>
          {props.mode === 'company' && (
            <p className="text-[13.5px] text-[#6E6E73] leading-relaxed">{props.scenario}</p>
          )}
        </div>

        <div className="bg-white rounded-[18px] border border-[rgba(60,60,67,0.12)] divide-y divide-[rgba(60,60,67,0.08)] overflow-hidden">
          {props.mode === 'company' && (
            <>
              <DetailRow label="Company Name" value={props.company.name} />
              <DetailRow label="Address" value={props.company.address} />
              <DetailRow label="Phone / Mobile" value={props.company.contact} />
              <DetailRow label="E-mail" value={props.company.email} />
              <DetailRow label="Financial Year" value={`${props.company.financialYear} (from ${props.company.fyStartDate})`} />
            </>
          )}

          {props.mode === 'stock-group' && (
            <>
              <DetailRow label="Name" value={props.stockGroup.name} />
              <DetailRow label="Under" value={props.stockGroup.under} />
              <DetailRow label="Should quantities be added" value={props.stockGroup.addQuantities ? 'Yes' : 'No'} />
            </>
          )}

          {props.mode === 'unit' && (
            <>
              <DetailRow label="Type" value={props.unit.unitType} />
              <DetailRow label="Symbol" value={props.unit.symbol} />
              <DetailRow label="Formal Name" value={props.unit.formalName} />
              <DetailRow label="Decimal Places" value={String(props.unit.decimalPlaces ?? 0)} />
            </>
          )}

          {props.mode === 'godown' && (
            <>
              <DetailRow label="Name" value={props.godown.name} />
              <DetailRow label="Under" value={props.godown.under} />
            </>
          )}

          {props.mode === 'stock-item' && (
            <>
              <DetailRow label="Name" value={props.stockItem.name} />
              <DetailRow label="Under Stock Group" value={props.stockItem.underGroup} />
              <DetailRow label="Units" value={props.stockItem.unit} />
            </>
          )}

          {props.mode === 'voucher-type' && (
            <>
              <DetailRow label="Voucher Type" value={props.vt.name} />
              <DetailRow label="Abbreviation" value={props.vt.abbreviation} />
              <DetailRow label="Use Advanced Config" value="Yes" />
              <DetailRow
                label="Width / Prefill with zero"
                value={`${props.vt.widthOfNumericalPart} digits · Yes`}
              />
              <DetailRow
                label="Restart Numbering"
                value={`${props.vt.restartApplicableFrom} (Start ${props.vt.restartStartingNumber}, ${props.vt.restartPeriodicity})`}
              />
              <DetailRow label="Prefix Details" value={`${props.vt.prefixApplicableFrom} → ${props.vt.prefix}`} />
              {props.vt.defaultPrintTitle && (
                <DetailRow label="Default Print Title" value={props.vt.defaultPrintTitle} />
              )}
              {props.vt.declaration && (
                <DetailRow label="Declaration" value={props.vt.declaration} />
              )}
            </>
          )}

          {props.mode === 'ledger' && (
            <>
              <DetailRow label="Ledger Name" value={props.ledger.ledgerName} />
              <DetailRow label="Under Group" value={props.ledger.primaryGroup} />
              <DetailRow
                label="Maintain bill-by-bill"
                value={props.ledger.maintainBillByBill ? 'Yes' : 'No'}
              />
              {props.ledger.openingBalance ? (
                <DetailRow
                  label="Opening Balance"
                  value={`₹${formatInr(props.ledger.openingBalance)} ${props.ledger.openingBalanceType ?? 'Dr'}`}
                />
              ) : null}
            </>
          )}

          {props.mode === 'voucher' && (
            <>
              <DetailRow label="Voucher Type" value={`${props.tx.voucherType} (${props.tx.shortcut})`} />
              <DetailRow label="Date" value={props.tx.date} />
              {props.tx.autoVoucherNo && (
                <DetailRow label="Voucher No." value={props.tx.autoVoucherNo} />
              )}
              {props.tx.partyLedger && <DetailRow label="Party A/c" value={props.tx.partyLedger} />}
              {props.tx.bankAccount && <DetailRow label="Bank A/c" value={props.tx.bankAccount} />}
              {props.tx.accountingLedger && (
                <DetailRow label="Purchase / Sales Ledger" value={props.tx.accountingLedger} />
              )}
              {props.tx.referenceNo && <DetailRow label="Reference / Invoice No" value={props.tx.referenceNo} />}
              {props.tx.orderNo && <DetailRow label="Order No" value={props.tx.orderNo} />}
              {props.tx.instrumentNo && (
                <DetailRow label="Cheque No." value={props.tx.instrumentNo} />
              )}
              {props.tx.billRef && <DetailRow label="Bill Reference" value={`${props.tx.billRefType ?? 'Agst Ref'} · ${props.tx.billRef}`} />}
              {props.tx.items?.map((it, idx) => (
                <DetailRow
                  key={idx}
                  label={idx === 0 ? 'Items' : ''}
                  value={`${it.itemName} · ${it.quantity} ${it.unit} @ ₹${formatInr(it.rate)} (${it.godown})`}
                />
              ))}
              {props.tx.sourceItems?.map((it, idx) => (
                <DetailRow
                  key={`s-${idx}`}
                  label="Source (Out)"
                  value={`${it.itemName} · ${it.quantity} ${it.unit} from ${it.godown}`}
                />
              ))}
              {props.tx.destinationItems?.map((it, idx) => (
                <DetailRow
                  key={`d-${idx}`}
                  label="Destination (In)"
                  value={`${it.itemName} · ${it.quantity} ${it.unit} to ${it.godown}`}
                />
              ))}
              {props.tx.physicalItems?.map((it, idx) => (
                <DetailRow
                  key={`p-${idx}`}
                  label={idx === 0 ? 'Physical Count' : ''}
                  value={`${it.itemName} (${it.godown}) → ${it.quantity} ${it.unit}`}
                />
              ))}
              {props.tx.amount ? (
                <DetailRow label="Amount" value={`₹${formatInr(props.tx.amount)}`} />
              ) : null}
              {props.tx.invoiceTotal ? (
                <DetailRow label="Total Value" value={`₹${formatInr(props.tx.invoiceTotal)}`} />
              ) : null}
              <DetailRow label="Narration" value={props.tx.narration} />
            </>
          )}
        </div>

        {props.mode === 'voucher' && props.tx.note && (
          <div className="flex items-start gap-2.5 px-4 py-3 rounded-[14px] bg-[#EBF5FF] border border-[#BFDBFE] text-[13px] text-[#1E3A8A]">
            <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{props.tx.note}</span>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={props.onContinue}
            className="h-[44px] px-6 rounded-[12px] bg-[#007AFF] hover:bg-[#0066D6] text-white text-[14.5px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
