import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type {
  CompanyParticulars,
  CostCategoryTaskItem,
  CostCenterVoucherItem,
  CostCentreTaskItem,
  LedgerTaskItem,
  VoucherTaskItem,
} from '../../types/assignments';
import type { TransactionLedgerPlanItem } from '../../utils/assignmentWalkthrough';
import { formatInr } from '../../utils/assignmentsEngine';

interface CompanyBriefingProps {
  mode: 'company';
  company: CompanyParticulars;
  stateLabel: string;
  caseCode: string;
  caseTitle: string;
  stepLabel?: string;
  onContinue: () => void;
}

interface TxLedgerBriefingProps {
  mode: 'tx-ledger';
  planItem: TransactionLedgerPlanItem;
  totalTransactions: number;
  doneMap: Record<string, boolean>;
  onContinue: () => void;
}

interface TxVoucherBriefingProps {
  mode: 'tx-voucher';
  tx: VoucherTaskItem;
  totalTransactions: number;
  onContinue: () => void;
}

interface CcLedgerBriefingProps {
  mode: 'cc-ledger';
  ledger: LedgerTaskItem;
  index: number;
  total: number;
  assignmentCode: string;
  onContinue: () => void;
}

interface CcCategoryBriefingProps {
  mode: 'cc-category';
  category: CostCategoryTaskItem;
  index: number;
  total: number;
  assignmentCode: string;
  onContinue: () => void;
}

interface CcCentreBriefingProps {
  mode: 'cc-centre';
  centre: CostCentreTaskItem;
  index: number;
  total: number;
  assignmentCode: string;
  onContinue: () => void;
}

interface CcVoucherBriefingProps {
  mode: 'cc-voucher';
  tx: CostCenterVoucherItem;
  totalTransactions: number;
  assignmentCode: string;
  onContinue: () => void;
}

export type TallyStepBriefingCardProps =
  | CompanyBriefingProps
  | TxLedgerBriefingProps
  | TxVoucherBriefingProps
  | CcLedgerBriefingProps
  | CcCategoryBriefingProps
  | CcCentreBriefingProps
  | CcVoucherBriefingProps;

export const TallyStepBriefingCard: React.FC<TallyStepBriefingCardProps> = (props) => {
  const ctaLabel =
    props.mode === 'company'
      ? 'Start Company Creation'
      : props.mode === 'tx-ledger'
        ? (() => {
            const pendingCount = props.planItem.newLedgers.filter(
              (l) => !props.doneMap[l.id],
            ).length;
            if (props.planItem.newLedgers.length === 0 || pendingCount === 0) {
              return 'Next Transaction';
            }
            return pendingCount === 1 ? 'Create 1 Ledger' : `Create ${pendingCount} Ledgers`;
          })()
        : props.mode === 'cc-ledger'
          ? 'Create Ledger'
          : props.mode === 'cc-category'
            ? 'Create Cost Category'
            : props.mode === 'cc-centre'
              ? 'Create Cost Centre'
              : 'Open Voucher Entry';

  const ariaTitle =
    props.mode === 'company'
      ? `${props.stepLabel ?? 'Step 1 of 3'}, Create Company (${props.caseCode})`
      : props.mode === 'tx-ledger'
        ? `Step 2 of 3, Ledgers for Transaction ${props.planItem.tx.order} of ${props.totalTransactions}`
        : props.mode === 'cc-ledger'
          ? `Step 2 of 4, Ledger ${props.index + 1} of ${props.total}`
          : props.mode === 'cc-category'
            ? `Step 3 of 4, Cost Category ${props.index + 1} of ${props.total}`
            : props.mode === 'cc-centre'
              ? `Step 3 of 4, Cost Centre ${props.index + 1} of ${props.total}`
              : props.mode === 'cc-voucher'
                ? `Step 4 of 4, Voucher Entry ${props.tx.order} of ${props.totalTransactions}`
                : `Step 3 of 3, Voucher Entry ${props.tx.order} of ${props.totalTransactions}`;

  const viewKey =
    props.mode === 'company'
      ? `company-${props.caseCode}`
      : props.mode === 'tx-ledger'
        ? `tx-ledger-${props.planItem.tx.id}`
        : props.mode === 'cc-ledger'
          ? `cc-ledger-${props.ledger.id}`
          : props.mode === 'cc-category'
            ? `cc-category-${props.category.id}`
            : props.mode === 'cc-centre'
              ? `cc-centre-${props.centre.id}`
              : props.mode === 'cc-voucher'
                ? `cc-voucher-${props.tx.id}`
                : `tx-voucher-${props.tx.id}`;

  return (
    <div
      role="region"
      aria-label={ariaTitle}
      data-keep-clear="step-briefing"
      className="absolute inset-0 z-40 bg-[#F2F2F7] text-[#1C1C1E] overflow-y-auto fluent-scroll flex flex-col"
    >
      <div
        key={viewKey}
        className="w-full max-w-[720px] mx-auto px-6 py-8 sm:py-11 my-auto flex flex-col gap-6 tp-enter"
      >
        {props.mode === 'company' && (
          <>
            <header className="space-y-1.5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-[#6E6E73]">
                <span>{props.stepLabel ?? 'Step 1 of 3'}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Assignment {props.caseCode}</span>
                <span aria-hidden="true">·</span>
                <span>{props.caseTitle}</span>
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-[1.15] text-[#1C1C1E] [text-wrap:balance]">
                Create Company
              </h2>
              <p className="text-[15px] leading-[1.5] text-[#6E6E73] pt-0.5">
                Enter these particulars in TallyPrime. Address and contact details are optional.
              </p>
            </header>

            <section aria-label="Company Details">
              <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                Company Details
              </div>
              <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
                {[
                  { label: 'Company Name', value: props.company.name, optional: false },
                  {
                    label: 'Financial Year',
                    value: `FY ${props.company.financialYear}`,
                    optional: false,
                  },
                  {
                    label: 'FY Beginning From',
                    value: props.company.fyStartDate,
                    optional: false,
                  },
                  { label: 'State', value: props.stateLabel, optional: true },
                  { label: 'Address', value: props.company.address, optional: true },
                  {
                    label: 'Contact & E-mail',
                    value: `${props.company.contact} · ${props.company.email}`,
                    optional: true,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-[180px_1fr] items-baseline gap-x-4 gap-y-0.5 px-5 py-3.5"
                  >
                    <div className="flex items-center gap-2 text-[13.5px] font-medium text-[#6E6E73]">
                      <span>{row.label}</span>
                      {row.optional ? (
                        <span className="text-[12px] font-normal text-[#8E8E93]">Optional</span>
                      ) : null}
                    </div>
                    <div className="text-[15px] font-semibold text-[#1C1C1E] tabular-nums">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {props.mode === 'tx-ledger' && (() => {
          const { tx, newLedgers, readyLedgers } = props.planItem;
          const pendingCount = newLedgers.filter((l) => !props.doneMap[l.id]).length;
          const hasNew = newLedgers.length > 0;
          const allThisTxDone = hasNew && pendingCount === 0;

          return (
            <>
              <header className="space-y-2">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-[#6E6E73] tabular-nums">
                  <span>Step 2 of 3</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Transaction {tx.order} of {props.totalTransactions}
                  </span>
                  {tx.date ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{tx.date}</span>
                    </>
                  ) : null}
                  {tx.billRef ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Bill {tx.billRef}</span>
                    </>
                  ) : null}
                </p>
                <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] leading-[1.2] text-[#1C1C1E] [text-wrap:balance]">
                  {tx.description}
                </h2>
              </header>

              {!hasNew ? (
                <section aria-label="Ledger Status">
                  <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] px-5 py-5 flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#F0FDF4] flex items-center justify-center shrink-0">
                      <CheckCircle2
                        className="w-5 h-5 text-[#15803D]"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-[16px] font-semibold text-[#1C1C1E]">
                        No new ledger needed
                      </div>
                      <p className="text-[14px] leading-[1.5] text-[#6E6E73]">
                        Every ledger used in this transaction is already ready in the company. Press Enter to move to the next transaction.
                      </p>
                    </div>
                  </div>
                </section>
              ) : (
                <section aria-label="Ledgers to create">
                  <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                    {allThisTxDone ? 'Ledgers already created' : 'New ledgers to create'}
                  </div>
                  <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[rgba(60,60,67,0.10)] text-[12px] font-medium text-[#6E6E73]">
                          <th className="px-5 py-3 font-medium">Ledger Name</th>
                          <th className="px-4 py-3 font-medium">Under Group</th>
                          <th className="px-5 py-3 font-medium text-right w-[108px]">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(60,60,67,0.10)]">
                        {newLedgers.map((l) => {
                          const isDone = Boolean(props.doneMap[l.id]);
                          return (
                            <tr key={l.id} className="bg-white">
                              <td className="px-5 py-3.5 text-[15px] font-semibold text-[#1C1C1E]">
                                {l.ledgerName}
                              </td>
                              <td className="px-4 py-3.5 text-[14px] font-medium text-[#3A3A3C]">
                                {l.primaryGroup}
                              </td>
                              <td className="px-5 py-3.5 text-right text-[13px] font-semibold whitespace-nowrap">
                                {isDone ? (
                                  <span className="text-[#15803D]">Created</span>
                                ) : (
                                  <span className="text-[#007AFF]">To create</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {readyLedgers.length > 0 && (
                <section aria-label="Already available ledgers">
                  <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                    Already available in company
                  </div>
                  <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
                    {readyLedgers.map((r) => (
                      <div
                        key={r.name}
                        className="flex items-center justify-between gap-4 px-5 py-3"
                      >
                        <span className="text-[14.5px] font-medium text-[#1C1C1E]">{r.name}</span>
                        <span className="text-[13px] text-[#6E6E73] whitespace-nowrap">
                          {r.reason === 'pre-created' ? 'Pre-created' : 'Created earlier'}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          );
        })()}

        {props.mode === 'tx-voucher' && (() => {
          const { tx } = props;
          const drTotal = tx.debitLines.reduce((s, d) => s + d.amount, 0);
          const crTotal = tx.creditLines.reduce((s, c) => s + c.amount, 0);
          const rows: Array<{ side: 'Dr' | 'Cr'; ledger: string; group: string; amount: number }> = [
            ...tx.debitLines.map((d) => ({ side: 'Dr' as const, ...d })),
            ...tx.creditLines.map((c) => ({ side: 'Cr' as const, ...c })),
          ];

          return (
            <>
              <header className="space-y-2">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-[#6E6E73] tabular-nums">
                  <span>Step 3 of 3</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Entry {tx.order} of {props.totalTransactions}
                  </span>
                  {tx.date ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{tx.date}</span>
                    </>
                  ) : null}
                  {tx.billRef && tx.billRefType ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {tx.billRefType}: {tx.billRef}
                      </span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span className="text-[#007AFF] font-semibold">
                    {tx.voucherType} ({tx.shortcut})
                  </span>
                </p>
                <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] leading-[1.2] text-[#1C1C1E] [text-wrap:balance]">
                  {tx.description}
                </h2>
              </header>

              <section aria-label="Accounting Entry">
                <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                  Journal Entry
                </div>
                <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[rgba(60,60,67,0.10)] text-[12px] font-medium text-[#6E6E73]">
                        <th className="px-5 py-3 font-medium w-[64px]">Dr/Cr</th>
                        <th className="px-3 py-3 font-medium">Ledger Particulars</th>
                        <th className="px-4 py-3 font-medium text-right w-[124px]">Debit (₹)</th>
                        <th className="px-5 py-3 font-medium text-right w-[124px]">Credit (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(60,60,67,0.10)]">
                      {rows.map((row, idx) => (
                        <tr key={`${row.side}-${row.ledger}-${idx}`} className="bg-white">
                          <td
                            className={`px-5 py-3.5 text-[14px] font-semibold align-top ${
                              row.side === 'Dr' ? 'text-[#007AFF]' : 'text-[#6E6E73]'
                            }`}
                          >
                            {row.side}
                          </td>
                          <td className="px-3 py-3.5 align-top">
                            <div className="text-[15px] font-semibold text-[#1C1C1E]">
                              {row.ledger}
                            </div>
                            <div className="text-[12.5px] text-[#6E6E73] mt-0.5">{row.group}</div>
                          </td>
                          <td className="px-4 py-3.5 text-right align-top text-[15px] font-semibold tabular-nums text-[#1C1C1E]">
                            {row.side === 'Dr' ? formatInr(row.amount) : ''}
                          </td>
                          <td className="px-5 py-3.5 text-right align-top text-[15px] font-semibold tabular-nums text-[#1C1C1E]">
                            {row.side === 'Cr' ? formatInr(row.amount) : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#F9F9FB] border-t border-[rgba(60,60,67,0.14)] tabular-nums">
                        <td
                          colSpan={2}
                          className="px-5 py-3.5 text-right text-[13.5px] font-semibold text-[#6E6E73]"
                        >
                          Total
                        </td>
                        <td className="px-4 py-3.5 text-right text-[15px] font-bold text-[#1C1C1E]">
                          {formatInr(drTotal)}
                        </td>
                        <td className="px-5 py-3.5 text-right text-[15px] font-bold text-[#1C1C1E]">
                          {formatInr(crTotal)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>

              {tx.note && (
                <div className="bg-white rounded-[14px] border border-[rgba(60,60,67,0.12)] px-5 py-3.5 text-[14px] leading-[1.5] text-[#3A3A3C]">
                  <span className="font-semibold text-[#1C1C1E]">Note:</span> {tx.note}
                </div>
              )}
            </>
          );
        })()}

        {props.mode === 'cc-ledger' && (
          <>
            <header className="space-y-1.5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-[#6E6E73] tabular-nums">
                <span>Step 2 of 4</span>
                <span aria-hidden="true">·</span>
                <span>Assignment {props.assignmentCode}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Ledger {props.index + 1} of {props.total}
                </span>
              </p>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.025em] leading-[1.15] text-[#1C1C1E]">
                Create Ledger
              </h2>
              <p className="text-[14.5px] leading-[1.5] text-[#6E6E73]">
                Cash is already pre-created in TallyPrime. Create this active ledger next.
              </p>
            </header>

            <section aria-label="Ledger Details">
              <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                Ledger Particulars
              </div>
              <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
                {[
                  { label: 'Ledger Name', value: props.ledger.ledgerName },
                  { label: 'Under Group', value: props.ledger.primaryGroup },
                  { label: 'Status', value: 'To create' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-[180px_1fr] items-baseline gap-x-4 px-5 py-3.5"
                  >
                    <span className="text-[13.5px] font-medium text-[#6E6E73]">{row.label}</span>
                    <span
                      className={`text-[15px] font-semibold ${
                        row.value === 'To create' ? 'text-[#007AFF]' : 'text-[#1C1C1E]'
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {props.mode === 'cc-category' && (
          <>
            <header className="space-y-1.5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-[#6E6E73] tabular-nums">
                <span>Step 3 of 4</span>
                <span aria-hidden="true">·</span>
                <span>Assignment {props.assignmentCode}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Cost Category {props.index + 1} of {props.total}
                </span>
              </p>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.025em] leading-[1.15] text-[#1C1C1E]">
                Create Cost Category
              </h2>
              <p className="text-[14.5px] leading-[1.5] text-[#6E6E73]">
                Group related cost centres under a single category in TallyPrime.
              </p>
            </header>

            <section aria-label="Cost Category Details">
              <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                Cost Category Particulars
              </div>
              <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
                {[
                  { label: 'Category Name', value: props.category.name },
                  {
                    label: 'Allocate Revenue Items',
                    value: props.category.allocateRevenue ? 'Yes' : 'No',
                  },
                  {
                    label: 'Allocate Non-revenue items',
                    value: props.category.allocateNonRevenue ? 'Yes' : 'No',
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-[220px_1fr] items-baseline gap-x-4 px-5 py-3.5"
                  >
                    <span className="text-[13.5px] font-medium text-[#6E6E73]">{row.label}</span>
                    <span className="text-[15px] font-semibold text-[#1C1C1E]">{row.value}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {props.mode === 'cc-centre' && (
          <>
            <header className="space-y-1.5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-[#6E6E73] tabular-nums">
                <span>Step 3 of 4</span>
                <span aria-hidden="true">·</span>
                <span>Assignment {props.assignmentCode}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Cost Centre {props.index + 1} of {props.total}
                </span>
              </p>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.025em] leading-[1.15] text-[#1C1C1E]">
                Create Cost Centre
              </h2>
              <p className="text-[14.5px] leading-[1.5] text-[#6E6E73]">
                Select the Cost Category first, then enter the Cost Centre name under Primary.
              </p>
            </header>

            <section aria-label="Cost Centre Details">
              <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                Cost Centre Particulars
              </div>
              <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-[rgba(60,60,67,0.10)] overflow-hidden">
                {[
                  { label: 'Category', value: props.centre.category },
                  { label: 'Cost Centre Name', value: props.centre.name },
                  { label: 'Under', value: `♦ ${props.centre.under}` },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-[180px_1fr] items-baseline gap-x-4 px-5 py-3.5"
                  >
                    <span className="text-[13.5px] font-medium text-[#6E6E73]">{row.label}</span>
                    <span className="text-[15px] font-semibold text-[#1C1C1E]">{row.value}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {props.mode === 'cc-voucher' && (() => {
          const { tx } = props;
          const drTotal = tx.debitLines.reduce((s, d) => s + d.amount, 0);
          const crTotal = tx.creditLines.reduce((s, c) => s + c.amount, 0);
          const rows: Array<{ side: 'Dr' | 'Cr'; ledger: string; group: string; amount: number }> = [
            ...tx.debitLines.map((d) => ({ side: 'Dr' as const, ...d })),
            ...tx.creditLines.map((c) => ({ side: 'Cr' as const, ...c })),
          ];
          const allocs = tx.costAllocations ?? [];

          return (
            <>
              <header className="space-y-2">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium text-[#6E6E73] tabular-nums">
                  <span>Step 4 of 4</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Entry {tx.order} of {props.totalTransactions}
                  </span>
                  {tx.date ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{tx.date}</span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span className="text-[#007AFF] font-semibold">
                    {tx.voucherType} ({tx.shortcut})
                  </span>
                </p>
                <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] leading-[1.2] text-[#1C1C1E] [text-wrap:balance]">
                  {tx.description}
                </h2>
              </header>

              <section aria-label="Accounting Entry">
                <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                  Voucher Entry
                </div>
                <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[rgba(60,60,67,0.10)] text-[12px] font-medium text-[#6E6E73]">
                        <th className="px-5 py-3 font-medium w-[64px]">Dr/Cr</th>
                        <th className="px-3 py-3 font-medium">Ledger Particulars</th>
                        <th className="px-4 py-3 font-medium text-right w-[124px]">Debit (₹)</th>
                        <th className="px-5 py-3 font-medium text-right w-[124px]">Credit (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(60,60,67,0.10)]">
                      {rows.map((row, idx) => (
                        <tr key={`${row.side}-${row.ledger}-${idx}`} className="bg-white">
                          <td
                            className={`px-5 py-3.5 text-[14px] font-semibold align-top ${
                              row.side === 'Dr' ? 'text-[#007AFF]' : 'text-[#6E6E73]'
                            }`}
                          >
                            {row.side}
                          </td>
                          <td className="px-3 py-3.5 align-top">
                            <div className="text-[15px] font-semibold text-[#1C1C1E]">
                              {row.ledger}
                            </div>
                            <div className="text-[12.5px] text-[#6E6E73] mt-0.5">{row.group}</div>
                          </td>
                          <td className="px-4 py-3.5 text-right align-top text-[15px] font-semibold tabular-nums text-[#1C1C1E]">
                            {row.side === 'Dr' ? formatInr(row.amount) : ''}
                          </td>
                          <td className="px-5 py-3.5 text-right align-top text-[15px] font-semibold tabular-nums text-[#1C1C1E]">
                            {row.side === 'Cr' ? formatInr(row.amount) : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#F9F9FB] border-t border-[rgba(60,60,67,0.14)] tabular-nums">
                        <td
                          colSpan={2}
                          className="px-5 py-3 text-right text-[13.5px] font-semibold text-[#6E6E73]"
                        >
                          Total
                        </td>
                        <td className="px-4 py-3 text-right text-[15px] font-bold text-[#1C1C1E]">
                          {formatInr(drTotal)}
                        </td>
                        <td className="px-5 py-3 text-right text-[15px] font-bold text-[#1C1C1E]">
                          {formatInr(crTotal)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>

              {allocs.length > 0 && (
                <section aria-label="Cost Centre Allocation Breakdown">
                  <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
                    Cost Centre Allocation ({tx.allocationLedger})
                  </div>
                  <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[rgba(60,60,67,0.10)] text-[12px] font-medium text-[#6E6E73]">
                          <th className="px-5 py-2.5 font-medium">Cost Category</th>
                          <th className="px-4 py-2.5 font-medium">Cost Centre</th>
                          <th className="px-5 py-2.5 font-medium text-right w-[130px]">Amount (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(60,60,67,0.10)]">
                        {allocs.map((entry, idx) => (
                          <tr key={`${entry.category}-${entry.costCentre}-${idx}`} className="bg-white">
                            <td className="px-5 py-3 text-[13.5px] font-semibold text-[#007AFF]">
                              {entry.category}
                            </td>
                            <td className="px-4 py-3 text-[14.5px] font-semibold text-[#1C1C1E]">
                              {entry.costCentre}
                            </td>
                            <td className="px-5 py-3 text-right text-[14.5px] font-semibold tabular-nums text-[#1C1C1E]">
                              {formatInr(entry.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          );
        })()}

        <footer className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-[13px] text-[#6E6E73]">
            <span>Press</span>
            <kbd className="inline-flex items-center justify-center px-2 py-0.5 rounded-[6px] bg-white border border-[rgba(60,60,67,0.18)] shadow-[0_1px_0_rgba(0,0,0,0.06)] text-[12px] font-semibold text-[#1C1C1E]">
              Enter
            </kbd>
            <span>to continue</span>
          </div>
          <button
            type="button"
            autoFocus
            onClick={props.onContinue}
            className="h-[44px] px-6 rounded-[12px] bg-[#007AFF] hover:bg-[#0066D6] active:scale-[0.99] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>
  );
};
