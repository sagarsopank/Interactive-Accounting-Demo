import type { DemoTopic } from '../types/demo';
import type { AssignmentKind } from '../types/assignments';
import { SESSION_FIVE_ASSIGNMENTS } from './sessionFiveAssignmentData';
import { SESSION_SIX_ASSIGNMENTS } from './sessionSixAssignmentData';
import { SESSION_SEVEN_EXAMPLES } from './sessionSevenExamplesData';
import { COST_CENTER_ASSIGNMENTS } from './costCenterAssignmentData';
import { INVENTORY_ASSIGNMENTS } from './inventoryAssignmentData';
import { ORDER_VOUCHER_ASSIGNMENTS } from './orderVoucherData';
import { EXAM_TOPIC_ID } from '../utils/voucherExam';

export interface AssignmentTopicBinding {
  kind: AssignmentKind;
  assignmentId: string;
}

export const MODULE_3_NAME = 'Module 2: Accounting Groups Assignments (5.3)';
export const MODULE_4_NAME = 'Module 3: Ledger Creation Assignments (6.2)';
export const MODULE_5_NAME = 'Module 4: Voucher Types Practical Cases (7.3)';
export const MODULE_6_NAME = 'Module 5: Cost Center Assignments';
export const MODULE_7_NAME = 'Module 6: Inventory Assignments';
export const MODULE_8_NAME = 'Module 7: Order Vouchers';

export const ASSIGNMENT_DEMO_TOPICS: DemoTopic[] = [
  ...SESSION_FIVE_ASSIGNMENTS.map(
    (a): DemoTopic => ({
      id: a.id,
      module: MODULE_3_NAME,
      title: `${a.title} (${a.subGroups.length} Groups)`,
      description: `Create ${a.title} (FY ${a.company.financialYear}) and configure all ${a.subGroups.length} Accounting Sub-Groups under their Primary Groups in TallyPrime.`,
      duration: `${Math.max(12, Math.round(a.subGroups.length * 0.8))} min`,
      steps: [
        {
          id: `${a.id}-step-company`,
          screenType: 'company-creation',
          screenshotUrl: null,
          title: `Create Company: ${a.company.name}`,
          instruction: `Enter mailing address, contact, email (${a.company.email}), and FY ${a.company.financialYear}.`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right',
        },
        ...a.subGroups.map((g) => ({
          id: g.id,
          screenType: 'group-creation' as const,
          screenshotUrl: null,
          title: `${g.subGroupName}`,
          instruction: `Create Sub-Group under Primary Group: ${g.primaryGroup}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
      ],
    }),
  ),
  ...SESSION_SIX_ASSIGNMENTS.map(
    (a): DemoTopic => ({
      id: a.id,
      module: MODULE_4_NAME,
      title: `${a.title} (${a.ledgers.length} Ledgers)`,
      description: `Open ${a.title} (FY ${a.company.financialYear}) with its ${a.groups.length} Session 05 Sub-Groups and create all ${a.ledgers.length} ledgers accurately.`,
      duration: `${Math.round(a.ledgers.length * 0.5)} min`,
      steps: a.ledgers.map((l) => ({
        id: l.id,
        screenType: 'ledger-creation' as const,
        screenshotUrl: null,
        title: l.ledgerName,
        instruction: `Create under ${l.subGroupName} (${l.primaryGroup})`,
        shortcut: 'Ctrl+A',
        hotspot: { top: 0, left: 0, width: 0, height: 0 },
        tooltipPosition: 'right' as const,
      })),
    }),
  ),
  ...SESSION_SEVEN_EXAMPLES.map(
    (c): DemoTopic => ({
      id: c.id,
      module: MODULE_5_NAME,
      title: `${c.companyName} — ${c.title} (${c.transactions.length} Vch)`,
      description: c.focus,
      duration: `${Math.max(12, Math.round(c.transactions.length * 1.4))} min`,
      steps: c.transactions.map((tx) => ({
        id: tx.id,
        screenType: 'voucher-journal' as const,
        screenshotUrl: null,
        title: `${tx.refLabel}. ${tx.description}`,
        instruction: `Record in ${tx.voucherType} (${tx.shortcut})${tx.date ? ` · ${tx.date}` : ''}${
          tx.billRef ? ` · ${tx.billRefType} ${tx.billRef}` : ''
        }`,
        shortcut: tx.shortcut,
        hotspot: { top: 0, left: 0, width: 0, height: 0 },
        tooltipPosition: 'right' as const,
      })),
    }),
  ),
  {
    id: EXAM_TOPIC_ID,
    module: MODULE_5_NAME,
    title: 'Practical Exam (50 Marks · 50 Min)',
    description:
      'Timed TallyPrime exam: Company Creation (5 Marks, flexible Address & Email), Gateway of Tally Ledgers-first phase (15 Marks), and 14 random Voucher entries (30 Marks). Pass mark: 30/50.',
    duration: '50 min',
    steps: [
      {
        id: `${EXAM_TOPIC_ID}-company`,
        screenType: 'company-creation',
        screenshotUrl: null,
        title: 'Stage 1. Company Creation (5 Marks)',
        instruction: 'Strict Company Name and State; flexible Address and E-mail.',
        shortcut: 'Ctrl+A',
        hotspot: { top: 0, left: 0, width: 0, height: 0 },
        tooltipPosition: 'right',
      },
      {
        id: `${EXAM_TOPIC_ID}-ledgers`,
        screenType: 'ledger-creation',
        screenshotUrl: null,
        title: 'Stage 2. Ledger Creation Phase (15 Marks)',
        instruction:
          'From Gateway of Tally, create all missing custom ledgers transaction-by-transaction before entering vouchers.',
        shortcut: 'C → L',
        hotspot: { top: 0, left: 0, width: 0, height: 0 },
        tooltipPosition: 'right',
      },
      {
        id: `${EXAM_TOPIC_ID}-vouchers`,
        screenType: 'voucher-journal',
        screenshotUrl: null,
        title: 'Stage 3. Voucher Entry Phase (30 Marks)',
        instruction:
          'Return to Gateway of Tally and record all 14 random voucher transactions one by one within 50:00.',
        shortcut: 'F4–F9',
        hotspot: { top: 0, left: 0, width: 0, height: 0 },
        tooltipPosition: 'right',
      },
    ],
  },
  ...COST_CENTER_ASSIGNMENTS.map(
    (a): DemoTopic => ({
      id: a.id,
      module: MODULE_6_NAME,
      title: `${a.company.name} (${a.transactions.length} Vch)`,
      description: a.scenario,
      duration: `${Math.max(12, Math.round((1 + a.ledgers.length + a.costCategories.length + a.costCentres.length + a.transactions.length) * 1.1))} min`,
      steps: [
        {
          id: `${a.id}-step-company`,
          screenType: 'company-creation' as const,
          screenshotUrl: null,
          title: `Create Company: ${a.company.name}`,
          instruction: `Create company for FY ${a.company.financialYear}.`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        },
        ...a.ledgers.map((l) => ({
          id: l.id,
          screenType: 'ledger-creation' as const,
          screenshotUrl: null,
          title: l.ledgerName,
          instruction: `Create under ${l.primaryGroup}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.costCategories.map((c) => ({
          id: c.id,
          screenType: 'cost-category-creation' as const,
          screenshotUrl: null,
          title: c.name,
          instruction: `Create Cost Category ${c.name}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.costCentres.map((c) => ({
          id: c.id,
          screenType: 'cost-centre-creation' as const,
          screenshotUrl: null,
          title: c.name,
          instruction: `Create Cost Centre under ${c.category}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.transactions.map((tx) => ({
          id: tx.id,
          screenType: 'voucher-journal' as const,
          screenshotUrl: null,
          title: `${tx.refLabel}. ${tx.description}`,
          instruction: tx.description,
          shortcut: tx.shortcut,
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
      ],
    }),
  ),
  ...INVENTORY_ASSIGNMENTS.map(
    (a): DemoTopic => ({
      id: a.id,
      module: MODULE_7_NAME,
      title: `${a.companyName} (${a.transactions.length} Vch)`,
      description: `${a.subtitle}. ${a.scenario}`,
      duration: `${Math.max(
        18,
        Math.round(
          (1 +
            a.ledgers.length +
            a.units.length +
            a.stockGroups.length +
            a.stockCategories.length +
            a.godowns.length +
            a.stockItems.length +
            a.transactions.length) *
            1.1,
        ),
      )} min`,
      steps: [
        {
          id: `${a.id}-step-company`,
          screenType: 'company-creation' as const,
          screenshotUrl: null,
          title: `Create Company: ${a.company.name}`,
          instruction: `Create company for FY ${a.company.financialYear}.`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        },
        ...a.ledgers.map((l) => ({
          id: l.id,
          screenType: 'ledger-creation' as const,
          screenshotUrl: null,
          title: l.ledgerName,
          instruction: `Create under ${l.primaryGroup}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.units.map((u) => ({
          id: u.id,
          screenType: 'unit-creation' as const,
          screenshotUrl: null,
          title: `Unit: ${u.symbol}`,
          instruction: u.unitType === 'Compound' ? u.formalName : `${u.symbol} (${u.formalName})`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.stockGroups.map((g) => ({
          id: g.id,
          screenType: 'stock-group-creation' as const,
          screenshotUrl: null,
          title: `Stock Group: ${g.name}`,
          instruction: `Under ${g.under}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.stockCategories.map((c) => ({
          id: c.id,
          screenType: 'stock-category-creation' as const,
          screenshotUrl: null,
          title: `Category: ${c.name}`,
          instruction: `Under ${c.under}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.godowns.map((gd) => ({
          id: gd.id,
          screenType: 'godown-creation' as const,
          screenshotUrl: null,
          title: `Godown: ${gd.name}`,
          instruction: `Under ${gd.under}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.stockItems.map((it) => ({
          id: it.id,
          screenType: 'stock-item-creation' as const,
          screenshotUrl: null,
          title: `Stock Item: ${it.name}`,
          instruction: `Under ${it.underGroup} · Unit: ${it.unit}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.transactions.map((tx) => ({
          id: tx.id,
          screenType:
            tx.entryMode === 'item-invoice'
              ? ('item-invoice-voucher' as const)
              : ('voucher-journal' as const),
          screenshotUrl: null,
          title: `${tx.refLabel}. ${tx.description}`,
          instruction: `${tx.voucherType} (${tx.shortcut})`,
          shortcut: tx.shortcut,
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
      ],
    }),
  ),
  ...ORDER_VOUCHER_ASSIGNMENTS.map(
    (a): DemoTopic => ({
      id: a.id,
      module: MODULE_8_NAME,
      title: `${a.companyName} (${a.transactions.length} Vch)`,
      description: `${a.subtitle}. ${a.scenario}`,
      duration: '45 min',
      steps: [
        {
          id: `${a.id}-step-company`,
          screenType: 'company-creation' as const,
          screenshotUrl: null,
          title: `Create Company: ${a.company.name}`,
          instruction: `FY ${a.company.financialYear} · ${a.company.address}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        },
        ...a.stockGroups.map((g) => ({
          id: g.id,
          screenType: 'stock-group-creation' as const,
          screenshotUrl: null,
          title: `Stock Group: ${g.name}`,
          instruction: `Under ${g.under}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.units.map((u) => ({
          id: u.id,
          screenType: 'unit-creation' as const,
          screenshotUrl: null,
          title: `Unit: ${u.symbol}`,
          instruction: `${u.symbol} (${u.formalName})`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.godowns.map((gd) => ({
          id: gd.id,
          screenType: 'godown-creation' as const,
          screenshotUrl: null,
          title: `Godown: ${gd.name}`,
          instruction: `Under ${gd.under}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.stockItems.map((it) => ({
          id: it.id,
          screenType: 'stock-item-creation' as const,
          screenshotUrl: null,
          title: `Stock Item: ${it.name}`,
          instruction: `Group ${it.underGroup} · Unit ${it.unit}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.voucherTypes.map((vt) => ({
          id: vt.id,
          screenType: 'voucher-type-alteration' as const,
          screenshotUrl: null,
          title: `Alter Voucher Type: ${vt.name}`,
          instruction: `Prefix "${vt.prefix}" · Width ${vt.widthOfNumericalPart} · Prefill Zero`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.ledgers.map((l) => ({
          id: l.id,
          screenType: 'ledger-creation' as const,
          screenshotUrl: null,
          title: l.ledgerName,
          instruction: `Under ${l.primaryGroup}`,
          shortcut: 'Ctrl+A',
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
        ...a.transactions.map((tx) => ({
          id: tx.id,
          screenType:
            tx.voucherType === 'Stock Journal'
              ? ('stock-journal' as const)
              : tx.voucherType === 'Physical Stock'
                ? ('physical-stock' as const)
                : ('order-voucher' as const),
          screenshotUrl: null,
          title: `${tx.refLabel}. ${tx.description}`,
          instruction: `${tx.voucherType} (${tx.shortcut})`,
          shortcut: tx.shortcut,
          hotspot: { top: 0, left: 0, width: 0, height: 0 },
          tooltipPosition: 'right' as const,
        })),
      ],
    }),
  ),
];

export const ASSIGNMENT_BINDINGS: Record<string, AssignmentTopicBinding> = Object.fromEntries([
  ...SESSION_FIVE_ASSIGNMENTS.map((a) => [
    a.id,
    { kind: 'groups' as const, assignmentId: a.id },
  ]),
  ...SESSION_SIX_ASSIGNMENTS.map((a) => [
    a.id,
    { kind: 'ledgers' as const, assignmentId: a.id },
  ]),
  ...SESSION_SEVEN_EXAMPLES.map((c) => [
    c.id,
    { kind: 'vouchers' as const, assignmentId: c.id },
  ]),
  [EXAM_TOPIC_ID, { kind: 'voucher-exam' as const, assignmentId: EXAM_TOPIC_ID }],
  ...COST_CENTER_ASSIGNMENTS.map((a) => [
    a.id,
    { kind: 'cost-centers' as const, assignmentId: a.id },
  ]),
  ...INVENTORY_ASSIGNMENTS.map((a) => [
    a.id,
    { kind: 'inventory' as const, assignmentId: a.id },
  ]),
  ...ORDER_VOUCHER_ASSIGNMENTS.map((a) => [
    a.id,
    { kind: 'order-vouchers' as const, assignmentId: a.id },
  ]),
]);

export function getAssignmentBinding(topicId: string | null | undefined): AssignmentTopicBinding | null {
  if (!topicId) return null;
  return ASSIGNMENT_BINDINGS[topicId] ?? null;
}
