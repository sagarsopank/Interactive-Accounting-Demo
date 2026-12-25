import React, { useMemo } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { DemoTopic } from '../../types/demo';
import type { CompanyParticulars } from '../../types/assignments';
import { getAssignmentBinding } from '../../data/assignmentTopics';
import { SESSION_FIVE_ASSIGNMENTS } from '../../data/sessionFiveAssignmentData';
import { SESSION_SIX_ASSIGNMENTS } from '../../data/sessionSixAssignmentData';
import { SESSION_SEVEN_EXAMPLES } from '../../data/sessionSevenExamplesData';
import { COST_CENTER_ASSIGNMENTS } from '../../data/costCenterAssignmentData';
import { INVENTORY_ASSIGNMENTS } from '../../data/inventoryAssignmentData';
import { ORDER_VOUCHER_ASSIGNMENTS } from '../../data/orderVoucherData';
import {
  buildVoucherCompanyParticulars,
  extractStateFromAddress,
} from '../../utils/assignmentWalkthrough';
import { PrimaryButton } from '../ui/DesignSystem';

interface LessonDetailViewProps {
  topic: DemoTopic;
  moduleIndex: number;
  lessonIndexInModule: number;
  isCompleted: boolean;
  isAssignment?: boolean;
  fontScaleClass: string;
  onStartLesson: (topicId: string) => void;
}

interface OverviewData {
  company: CompanyParticulars | null;
  stateLabel: string;
  sectionLabel: string;
  countLabel: string;
  items: Array<{ id: string; text: string; subtext?: string }>;
  costCategories?: Array<{ id: string; name: string; centres: string[] }>;
  inventorySections?: Array<{ label: string; value: string }>;
  stockItems?: Array<{ id: string; name: string; meta: string }>;
  ledgers?: Array<{ id: string; name: string; group: string }>;
}

export const LessonDetailView: React.FC<LessonDetailViewProps> = ({
  topic,
  isCompleted,
  fontScaleClass,
  onStartLesson,
}) => {
  const overview = useMemo<OverviewData>(() => {
    const binding = getAssignmentBinding(topic.id);

    if (binding?.kind === 'groups') {
      const assignment = SESSION_FIVE_ASSIGNMENTS.find((a) => a.id === binding.assignmentId);
      if (assignment) {
        return {
          company: assignment.company,
          stateLabel: extractStateFromAddress(assignment.company.address),
          sectionLabel: 'Sub-Groups',
          countLabel: `${assignment.subGroups.length} sub-groups`,
          items: assignment.subGroups.map((g) => ({
            id: g.id,
            text: g.subGroupName,
            subtext: g.primaryGroup,
          })),
        };
      }
    }

    if (binding?.kind === 'ledgers') {
      const assignment = SESSION_SIX_ASSIGNMENTS.find((a) => a.id === binding.assignmentId);
      if (assignment) {
        return {
          company: assignment.company,
          stateLabel: extractStateFromAddress(assignment.company.address),
          sectionLabel: 'Ledgers',
          countLabel: `${assignment.ledgers.length} ledgers`,
          items: assignment.ledgers.map((l) => ({
            id: l.id,
            text: l.ledgerName,
            subtext: `${l.subGroupName} · ${l.primaryGroup}`,
          })),
        };
      }
    }

    if (binding?.kind === 'vouchers') {
      const voucherCase = SESSION_SEVEN_EXAMPLES.find((c) => c.id === binding.assignmentId);
      if (voucherCase) {
        const company = buildVoucherCompanyParticulars(voucherCase);
        return {
          company,
          stateLabel: extractStateFromAddress(company.address),
          sectionLabel: 'Transactions',
          countLabel: `${voucherCase.transactions.length} transactions`,
          items: voucherCase.transactions.map((tx) => ({
            id: tx.id,
            text: `${tx.refLabel}. ${tx.description}`,
          })),
        };
      }
    }

    if (binding?.kind === 'voucher-exam') {
      return {
        company: null,
        stateLabel: 'India',
        sectionLabel: 'Exam Structure',
        countLabel: '50 marks · 50 min · Pass 30/50',
        items: [
          {
            id: 'exam-rule-company',
            text: 'Stage 1: Company Creation (5 Marks)',
            subtext: 'Strict Company Name and State · Flexible Address and E-mail',
          },
          {
            id: 'exam-rule-ledgers',
            text: 'Stage 2: Gateway → Create All Ledgers First (15 Marks)',
            subtext: 'Transaction-wise creation of missing custom ledgers (only Cash & P&L pre-seeded)',
          },
          {
            id: 'exam-rule-vouchers',
            text: 'Stage 3: Gateway → 14 Random Voucher Entries (30 Marks)',
            subtext: 'Drawn randomly from all 7 Module 4 cases · No default step instructions in header',
          },
          {
            id: 'exam-rule-hints',
            text: '3 Wrong Clicks → 1 Hint (2 Hints per Item)',
            subtext: 'Exhausting both hints reveals the answer briefly and auto-advances',
          },
          {
            id: 'exam-rule-timer',
            text: '50-Minute Auto-Submit Timer & 50-Mark Result Review',
            subtext: 'Auto-closes at 00:00 · Pass mark 30/50 with section breakdown and Retry',
          },
        ],
      };
    }

    if (binding?.kind === 'cost-centers') {
      const assignment = COST_CENTER_ASSIGNMENTS.find((a) => a.id === binding.assignmentId);
      if (assignment) {
        return {
          company: assignment.company,
          stateLabel: extractStateFromAddress(assignment.company.address),
          sectionLabel: 'Transactions',
          countLabel: `${assignment.transactions.length} transactions`,
          costCategories: assignment.costCategories.map((cat) => ({
            id: cat.id,
            name: cat.name,
            centres: assignment.costCentres
              .filter((ctr) => ctr.category === cat.name)
              .map((ctr) => ctr.name),
          })),
          ledgers: assignment.ledgers.map((l) => ({
            id: l.id,
            name: l.ledgerName,
            group: l.primaryGroup,
          })),
          items: assignment.transactions.map((tx) => ({
            id: tx.id,
            text: `${tx.refLabel}. ${tx.description}`,
          })),
        };
      }
    }

    if (binding?.kind === 'inventory') {
      const assignment = INVENTORY_ASSIGNMENTS.find((a) => a.id === binding.assignmentId);
      if (assignment) {
        const inventorySections: Array<{ label: string; value: string }> = [
          {
            label: 'Units of Measure',
            value: assignment.units
              .map((u) => (u.unitType === 'Compound' ? u.formalName : `${u.symbol} (${u.formalName})`))
              .join(' · '),
          },
        ];
        if (assignment.stockGroups.length > 0) {
          inventorySections.push({
            label: 'Stock Groups',
            value: assignment.stockGroups.map((g) => g.name).join(' · '),
          });
        }
        if (assignment.stockCategories.length > 0) {
          inventorySections.push({
            label: 'Stock Categories',
            value: assignment.stockCategories.map((c) => c.name).join(' · '),
          });
        }
        if (assignment.godowns.length > 0) {
          inventorySections.push({
            label: 'Godowns',
            value: assignment.godowns.map((gd) => gd.name).join(' · '),
          });
        }

        return {
          company: assignment.company,
          stateLabel: extractStateFromAddress(assignment.company.address),
          sectionLabel: 'Transactions',
          countLabel: `${assignment.transactions.length} transactions`,
          inventorySections,
          stockItems: assignment.stockItems.map((item) => ({
            id: item.id,
            name: item.name,
            meta: [
              item.underGroup,
              assignment.hasStockCategories && item.category ? item.category : null,
              item.unit,
            ]
              .filter(Boolean)
              .join(' · '),
          })),
          ledgers: assignment.ledgers.map((l) => ({
            id: l.id,
            name: l.ledgerName,
            group: l.primaryGroup,
          })),
          items: assignment.transactions.map((tx) => ({
            id: tx.id,
            text: `${tx.date} — ${tx.description}`,
            subtext:
              tx.entryMode === 'item-invoice' && tx.items
                ? `${tx.voucherType} (Item Invoice) · ${tx.items
                    .map((it) => `${it.quantity} ${it.unit} ${it.itemName} @ ₹${it.rate}`)
                    .join(', ')}${tx.note ? ` — ${tx.note}` : ''}`
                : tx.note ?? `${tx.voucherType} (${tx.shortcut})`,
          })),
        };
      }
    }

    if (binding?.kind === 'order-vouchers') {
      const assignment = ORDER_VOUCHER_ASSIGNMENTS.find((a) => a.id === binding.assignmentId);
      if (assignment) {
        return {
          company: assignment.company,
          stateLabel: assignment.company.state,
          sectionLabel: 'Transactions',
          countLabel: `${assignment.transactions.length} vouchers · 5 steps`,
          inventorySections: [
            {
              label: 'Stock Group & Unit',
              value: `${assignment.stockGroups.map((g) => g.name).join(', ')} · ${assignment.units
                .map((u) => `${u.symbol} (${u.formalName})`)
                .join(', ')}`,
            },
            {
              label: 'Godowns',
              value: assignment.godowns.map((gd) => gd.name).join(' · '),
            },
            {
              label: 'Voucher Type Alterations',
              value: assignment.voucherTypes
                .map((vt) => `${vt.name} (Prefix: "${vt.prefix}")`)
                .join(' · '),
            },
          ],
          stockItems: assignment.stockItems.map((item) => ({
            id: item.id,
            name: item.name,
            meta: `${item.underGroup} · ${item.unit}`,
          })),
          ledgers: assignment.ledgers.map((l) => ({
            id: l.id,
            name: l.isAlterExisting ? `${l.ledgerName} (Alter)` : l.ledgerName,
            group: l.openingBalance
              ? `${l.primaryGroup} · ₹${l.openingBalance.toLocaleString('en-IN')} ${l.openingBalanceType}`
              : l.maintainBillByBill
                ? `${l.primaryGroup} · Bill-by-bill`
                : l.primaryGroup,
          })),
          items: assignment.transactions.map((tx) => ({
            id: tx.id,
            text: `${tx.date} — ${tx.description}`,
            subtext: `${tx.voucherType} (${tx.shortcut})${tx.autoVoucherNo ? ` · No. ${tx.autoVoucherNo}` : ''}`,
          })),
        };
      }
    }

    return {
      company: null,
      stateLabel: '',
      sectionLabel: 'Transactions',
      countLabel: `${topic.steps.length} items`,
      items: topic.steps.map((s) => ({
        id: s.id,
        text: s.title,
      })),
    };
  }, [topic]);

  const companyRows = overview.company
    ? [
        { label: 'Company Name', value: overview.company.name },
        { label: 'Financial Year', value: `FY ${overview.company.financialYear}` },
        { label: 'FY Beginning From', value: overview.company.fyStartDate },
        { label: 'State', value: overview.stateLabel },
        { label: 'Address', value: overview.company.address },
        { label: 'Contact & E-mail', value: `${overview.company.contact} · ${overview.company.email}` },
      ]
    : [];

  return (
    <div className={`max-w-[920px] mx-auto px-4 sm:px-7 lg:px-9 py-6 space-y-6 ${fontScaleClass}`}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 tp-enter">
        <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] text-[#1C1C1E] leading-tight min-w-0">
          Assignment Overview
        </h1>
        <PrimaryButton size="md" onClick={() => onStartLesson(topic.id)}>
          {isCompleted ? (
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          )}
          <span>{isCompleted ? 'Review Lab' : 'Start Lab'}</span>
        </PrimaryButton>
      </div>

      {/* Company Details Table Card */}
      {companyRows.length > 0 && (
        <section aria-label="Company Details" className="tp-enter-delay-1">
          <div className="px-4 mb-2 text-[13px] font-medium text-[#6E6E73]">
            Company Details
          </div>
          <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-[rgba(60,60,67,0.10)]">
                {companyRows.map((row) => (
                  <tr key={row.label} className="bg-white">
                    <th
                      scope="row"
                      className="w-[180px] sm:w-[210px] px-5 py-3.5 text-[13.5px] font-medium text-[#6E6E73] align-top"
                    >
                      {row.label}
                    </th>
                    <td className="px-5 py-3.5 text-[15px] font-semibold text-[#1C1C1E] tabular-nums align-top">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Cost Categories & Cost Centres Card (Module 5 only) */}
      {overview.costCategories && overview.costCategories.length > 0 && (
        <section aria-label="Cost Categories and Cost Centres" className="tp-enter-delay-1">
          <div className="px-4 mb-2 flex items-center justify-between gap-2 text-[13px] font-medium text-[#6E6E73]">
            <span>Cost Categories &amp; Cost Centres</span>
            <span className="tabular-nums">{overview.costCategories.length} categories</span>
          </div>
          <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden divide-y divide-[rgba(60,60,67,0.10)]">
            {overview.costCategories.map((cat) => (
              <div key={cat.id} className="px-5 py-3.5">
                <div className="text-[14px] font-bold text-[#1C1C1E]">{cat.name}</div>
                <div className="text-[13px] text-[#6E6E73] mt-0.5 leading-snug">
                  {cat.centres.join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Inventory Structure & Stock Items Card (Module 6 only) */}
      {overview.inventorySections && overview.inventorySections.length > 0 && (
        <section aria-label="Inventory Details" className="tp-enter-delay-1">
          <div className="px-4 mb-2 flex items-center justify-between gap-2 text-[13px] font-medium text-[#6E6E73]">
            <span>Inventory Details</span>
            <span className="tabular-nums">{overview.stockItems?.length ?? 0} stock items</span>
          </div>
          <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden divide-y divide-[rgba(60,60,67,0.10)]">
            {overview.inventorySections.map((sec) => (
              <div key={sec.label} className="px-5 py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                <span className="text-[13.5px] font-medium text-[#6E6E73] shrink-0">{sec.label}</span>
                <span className="text-[14px] font-semibold text-[#1C1C1E] sm:text-right">{sec.value}</span>
              </div>
            ))}
            {overview.stockItems && overview.stockItems.length > 0 && (
              <div className="px-5 py-3 space-y-1.5 bg-[#F9F9FB]">
                <div className="text-[12px] font-semibold text-[#6E6E73]">Stock Items</div>
                <div className="divide-y divide-[rgba(60,60,67,0.08)]">
                  {overview.stockItems.map((it) => (
                    <div key={it.id} className="py-1.5 flex items-baseline justify-between gap-3 text-[13.5px]">
                      <span className="font-semibold text-[#1C1C1E]">{it.name}</span>
                      <span className="text-[#6E6E73] text-[12.5px] shrink-0">{it.meta}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Ledgers Card (Module 5 & 6) */}
      {overview.ledgers && overview.ledgers.length > 0 && (
        <section aria-label="Ledgers to Create" className="tp-enter-delay-1">
          <div className="px-4 mb-2 flex items-center justify-between gap-2 text-[13px] font-medium text-[#6E6E73]">
            <span>Ledgers</span>
            <span className="tabular-nums">{overview.ledgers.length} ledgers</span>
          </div>
          <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden divide-y divide-[rgba(60,60,67,0.10)]">
            {overview.ledgers.map((l) => (
              <div key={l.id} className="px-5 py-3 flex items-baseline justify-between gap-4">
                <span className="text-[14px] font-medium text-[#1C1C1E]">{l.name}</span>
                <span className="text-[12.5px] text-[#6E6E73] shrink-0">{l.group}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Transactions / Items Card (clean list, no shortcut keys or Record-in instructions) */}
      <section aria-label={overview.sectionLabel} className="tp-enter-delay-2">
        <div className="px-4 mb-2 flex items-center justify-between gap-2 text-[13px] font-medium text-[#6E6E73]">
          <span>{overview.sectionLabel}</span>
          <span className="tabular-nums">{overview.countLabel}</span>
        </div>
        <div className="bg-white rounded-[16px] border border-[rgba(60,60,67,0.12)] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
          <ol className="divide-y divide-[rgba(60,60,67,0.10)]">
            {overview.items.map((item, idx) => (
              <li
                key={item.id}
                className="px-5 py-3.5 flex items-baseline gap-4 hover:bg-[#F9F9FB] transition-colors"
              >
                <span className="w-7 text-[13px] font-medium text-[#8E8E93] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-medium text-[#1C1C1E] leading-snug">
                    {item.text}
                  </div>
                  {item.subtext && (
                    <div className="text-[12.5px] text-[#6E6E73] mt-0.5">
                      {item.subtext}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
