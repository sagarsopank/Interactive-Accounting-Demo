import type { DemoStep, ScreenType } from '../types/demo';
import type { OrderVoucherAssignment, OrderVoucherKind } from '../types/assignments';
import { formatInr, normalizeDateToken, normalizeLabel, parseInrAmount } from './assignmentsEngine';
import type { InvoiceDraftLine } from './inventoryEngine';
import type { TallyVoucherLine } from '../components/tally/TallyAccountingVoucherScreen';
import type { WalkthroughGuideResult } from './inventoryWalkthrough';
import type { OrderVoucherDraft, VoucherTypeAlterDraft } from './orderVoucherEngine';

export type OrderLabStage =
  | { kind: 'company' }
  | { kind: 'stock-group'; index: number }
  | { kind: 'unit'; index: number }
  | { kind: 'godown'; index: number }
  | { kind: 'stock-item'; index: number }
  | { kind: 'voucher-type'; index: number }
  | { kind: 'ledger'; index: number }
  | { kind: 'voucher'; index: number }
  | { kind: 'complete' };

export interface OrderWalkthroughInput {
  stage: OrderLabStage;
  showGateway: boolean;
  showMasterMenu: boolean;
  showAlterMenu: boolean;
  showVtSecondary: boolean;
  showOtherVouchersPopup: boolean;
  assignment: OrderVoucherAssignment;
  companyForm: Record<string, string>;
  sgForm: { name: string; alias: string; under: string; addQuantities: 'Yes' | 'No' };
  unitForm: {
    unitType: 'Simple' | 'Compound';
    symbol: string;
    formalName: string;
    uqc: string;
    decimalPlaces: string;
    firstUnit: string;
    conversion: string;
    secondUnit: string;
  };
  gdForm: { name: string; alias: string; under: string };
  siForm: {
    name: string;
    alias: string;
    underGroup: string;
    category: string;
    unit: string;
  };
  vtDraft: VoucherTypeAlterDraft;
  ledgerForm: Record<string, string>;
  vchType: OrderVoucherKind;
  vchDate: string;
  invParty: string;
  invAcctLedger: string;
  invLines: InvoiceDraftLine[];
  acctLines: TallyVoucherLine[];
  ordDraft: OrderVoucherDraft;
  activeFieldKey?: string | null;
}

function makeStep(
  id: string,
  screenType: ScreenType,
  title: string,
  instruction: string,
  shortcut: string,
  activeField: string,
  hintText?: string,
): DemoStep {
  return {
    id,
    screenType,
    screenshotUrl: null,
    title,
    instruction,
    shortcut,
    hotspot: { top: 0, left: 0, width: 0, height: 0 },
    tooltipPosition: 'right',
    activeField,
    hintText,
  };
}

function matchesText(actual: string | undefined, expected: string): boolean {
  return normalizeLabel(actual ?? '') === normalizeLabel(expected);
}

export function isItemInvoiceOrderTx(vchType: OrderVoucherKind): boolean {
  return vchType === 'Purchase' || vchType === 'Sales';
}

export function isAccountingOrderTx(vchType: OrderVoucherKind): boolean {
  return vchType === 'Receipt' || vchType === 'Payment';
}

export function getOrderFieldSequence(
  stage: OrderLabStage,
  assignment: OrderVoucherAssignment,
  acctLines: TallyVoucherLine[],
): string[] {
  if (stage.kind === 'complete') return [];

  if (stage.kind === 'company') {
    const seq = ['companyName'];
    if (assignment.company.address.trim()) seq.push('address');
    seq.push('state');
    if (assignment.company.email.trim()) seq.push('email');
    seq.push('fyFrom', 'accept');
    return seq;
  }

  if (stage.kind === 'stock-group') return ['sgName', 'sgUnder', 'accept'];

  if (stage.kind === 'unit') {
    const expected = assignment.units[stage.index];
    if (!expected) return ['accept'];
    const seq = ['unitType', 'unitSymbol'];
    if (expected.formalName.trim()) seq.push('unitFormal');
    seq.push('unitDecimals', 'accept');
    return seq;
  }

  if (stage.kind === 'godown') return ['gdName', 'accept'];
  if (stage.kind === 'stock-item') return ['siName', 'siUnder', 'siUnit', 'accept'];

  if (stage.kind === 'voucher-type') {
    const vt = assignment.voucherTypes[stage.index];
    const seq = ['vtAdvConfig', 'vtWidth', 'vtPrefill', 'vtPrefix'];
    if (vt?.defaultPrintTitle) seq.push('vtPrintTitle');
    if (vt?.declaration) seq.push('vtDeclaration');
    seq.push('accept');
    return seq;
  }

  if (stage.kind === 'ledger') {
    const led = assignment.ledgers[stage.index];
    const seq = ['ledgerName', 'ledgerUnder'];
    if (led?.openingBalance) seq.push('ledgerOpBal', 'ledgerOpBalType');
    seq.push('accept');
    return seq;
  }

  const tx = assignment.transactions[stage.index];
  if (!tx) return ['accept'];

  if (isItemInvoiceOrderTx(tx.voucherType)) {
    return ['invTypeBadge', 'invDate', 'invParty', 'invAcct', 'invItem-0', 'accept'];
  }

  if (isAccountingOrderTx(tx.voucherType)) {
    const seq: string[] = ['vchTypeBadge', 'vchDate'];
    const ids = acctLines.length > 0 ? acctLines.map((l) => l.id) : ['al-1', 'al-2'];
    for (const id of ids) {
      seq.push(`vchLedger-${id}`, `vchAmount-${id}`);
    }
    seq.push('accept');
    return seq;
  }

  if (tx.voucherType === 'Stock Journal') {
    return ['ordTypeBadge', 'ordDate', 'sjSrcItem-0', 'sjDstItem-0', 'accept'];
  }

  if (tx.voucherType === 'Physical Stock') {
    return ['ordTypeBadge', 'ordDate', 'psItem-0', 'accept'];
  }

  const seq = ['ordTypeBadge', 'ordDate', 'ordParty'];
  if (tx.voucherType === 'Purchase Order' || tx.voucherType === 'Sales Order') {
    seq.push('ordOrderNo');
  }
  if (tx.voucherType !== 'Rejections Out' && tx.voucherType !== 'Rejections In') {
    seq.push('ordAcct');
  }
  if (tx.referenceNo) seq.push('ordRef');
  seq.push('ordItem-0', 'accept');
  return seq;
}

export function validateOrderField(
  fieldKey: string,
  input: OrderWalkthroughInput,
): string | null {
  const { stage, assignment } = input;
  if (fieldKey === 'accept' || stage.kind === 'complete') return null;

  if (stage.kind === 'company') {
    if (fieldKey === 'companyName' && !matchesText(input.companyForm.companyName, assignment.company.name)) {
      return `Enter "${assignment.company.name}" in Company Name.`;
    }
    if (fieldKey === 'address' && !input.companyForm.address?.trim()) {
      return `Enter address "${assignment.company.address}".`;
    }
    if (fieldKey === 'state' && !matchesText(input.companyForm.state, assignment.company.state)) {
      return `Select "${assignment.company.state}" in State.`;
    }
    if (fieldKey === 'email' && !input.companyForm.email?.trim()) {
      return `Enter email "${assignment.company.email}".`;
    }
    return null;
  }

  if (stage.kind === 'stock-group') {
    const sg = assignment.stockGroups[stage.index];
    if (fieldKey === 'sgName' && !matchesText(input.sgForm.name, sg.name)) {
      return `Enter "${sg.name}" in Stock Group Name.`;
    }
    if (fieldKey === 'sgUnder' && !matchesText(input.sgForm.under, sg.under)) {
      return `Select "${sg.under}" under Group.`;
    }
    return null;
  }

  if (stage.kind === 'unit') {
    const u = assignment.units[stage.index];
    if (fieldKey === 'unitSymbol' && !matchesText(input.unitForm.symbol, u.symbol)) {
      return `Enter "${u.symbol}" as Unit Symbol.`;
    }
    if (fieldKey === 'unitFormal' && !matchesText(input.unitForm.formalName, u.formalName)) {
      return `Enter "${u.formalName}" as Formal name.`;
    }
    return null;
  }

  if (stage.kind === 'godown') {
    const g = assignment.godowns[stage.index];
    if (fieldKey === 'gdName' && !matchesText(input.gdForm.name, g.name)) {
      return `Enter "${g.name}" as Godown Name.`;
    }
    return null;
  }

  if (stage.kind === 'stock-item') {
    const si = assignment.stockItems[stage.index];
    if (fieldKey === 'siName' && !matchesText(input.siForm.name, si.name)) {
      return `Enter "${si.name}" as Stock Item Name.`;
    }
    if (fieldKey === 'siUnder' && !matchesText(input.siForm.underGroup, si.underGroup)) {
      return `Select "${si.underGroup}" under Group.`;
    }
    if (fieldKey === 'siUnit' && !matchesText(input.siForm.unit, si.unit)) {
      return `Select "${si.unit}" as Units.`;
    }
    return null;
  }

  if (stage.kind === 'voucher-type') {
    const vt = assignment.voucherTypes[stage.index];
    if (fieldKey === 'vtAdvConfig' && input.vtDraft.useAdvanceConfig !== 'Yes') {
      return 'Set Use advanced configuration to Yes to open numbering rules.';
    }
    if (fieldKey === 'vtWidth' && Number(input.vtDraft.widthOfNumericalPart) !== vt.widthOfNumericalPart) {
      return `Enter ${vt.widthOfNumericalPart} for Width of Numerical Part.`;
    }
    if (fieldKey === 'vtPrefill' && input.vtDraft.prefillWithZero !== 'Yes') {
      return 'Set Prefill with zero to Yes.';
    }
    if (fieldKey === 'vtPrefix' && !matchesText(input.vtDraft.prefix, vt.prefix)) {
      return `Enter Prefix "${vt.prefix}".`;
    }
    return null;
  }

  if (stage.kind === 'ledger') {
    const led = assignment.ledgers[stage.index];
    if (fieldKey === 'ledgerName' && !matchesText(input.ledgerForm.ledgerName, led.ledgerName)) {
      return `Enter "${led.ledgerName}" in Name.`;
    }
    if (fieldKey === 'ledgerUnder' && !matchesText(input.ledgerForm.ledgerUnder, led.primaryGroup)) {
      return `Select "${led.primaryGroup}" under Group.`;
    }
    if (fieldKey === 'ledgerOpBal' && led.openingBalance) {
      const typed = parseInrAmount(input.ledgerForm.ledgerOpBal || '');
      if (Math.abs(typed - led.openingBalance) > 0.01) {
        return `Enter Opening Balance ₹${formatInr(led.openingBalance)}.`;
      }
    }
    if (fieldKey === 'ledgerOpBalType' && led.openingBalance && led.openingBalanceType) {
      if ((input.ledgerForm.ledgerOpBalType || 'Dr') !== led.openingBalanceType) {
        return `Select "${led.openingBalanceType}" beside the Opening Balance.`;
      }
    }
    return null;
  }

  const tx = assignment.transactions[stage.index];
  if (!tx) return null;

  if (fieldKey === 'invTypeBadge' || fieldKey === 'vchTypeBadge' || fieldKey === 'ordTypeBadge') {
    if (input.vchType !== tx.voucherType) {
      return `Switch to ${tx.voucherType} (${tx.shortcut}) using the right bar or F10: Other Vouchers.`;
    }
  }
  if (fieldKey === 'invDate' || fieldKey === 'vchDate' || fieldKey === 'ordDate') {
    const actualDate = isItemInvoiceOrderTx(tx.voucherType) || isAccountingOrderTx(tx.voucherType)
      ? input.vchDate
      : input.ordDraft.date;
    if (normalizeDateToken(actualDate) !== normalizeDateToken(tx.date)) {
      return `Set voucher date to ${tx.date} (press F2).`;
    }
  }
  if (fieldKey === 'invParty' && tx.partyLedger && !matchesText(input.invParty, tx.partyLedger)) {
    return `Select "${tx.partyLedger}" as Party A/c Name.`;
  }
  if (fieldKey === 'invAcct' && tx.accountingLedger && !matchesText(input.invAcctLedger, tx.accountingLedger)) {
    return `Select "${tx.accountingLedger}" as Ledger.`;
  }
  if (fieldKey === 'ordParty' && tx.partyLedger && !matchesText(input.ordDraft.partyLedger, tx.partyLedger)) {
    return `Select "${tx.partyLedger}" as Party / Ledger Account.`;
  }
  if (fieldKey === 'ordAcct' && tx.accountingLedger && !matchesText(input.ordDraft.accountingLedger, tx.accountingLedger)) {
    return `Select "${tx.accountingLedger}" as Purchase / Sales Ledger.`;
  }
  if (fieldKey.startsWith('vchLedger-') && tx.partyLedger && tx.bankAccount) {
    const idx = input.acctLines.findIndex((l) => `vchLedger-${l.id}` === fieldKey);
    const expected =
      tx.voucherType === 'Receipt'
        ? idx === 0
          ? tx.partyLedger
          : tx.bankAccount
        : idx === 0
          ? tx.partyLedger
          : tx.bankAccount;
    const actual = input.acctLines[idx]?.ledger ?? '';
    if (actual && !matchesText(actual, expected)) {
      return `Select "${expected}" on this line.`;
    }
  }
  if (fieldKey.startsWith('vchAmount-') && tx.amount) {
    const idx = input.acctLines.findIndex((l) => `vchAmount-${l.id}` === fieldKey);
    const amt = parseInrAmount(input.acctLines[idx]?.amount ?? '');
    if (Math.abs(amt - tx.amount) > 0.01) {
      return `Enter ₹${formatInr(tx.amount)} in the amount column.`;
    }
  }

  return null;
}

export function computeOrderWalkthroughGuide(
  input: OrderWalkthroughInput,
): WalkthroughGuideResult | null {
  const { stage, assignment } = input;
  if (stage.kind === 'complete') return null;

  // 1. Gateway of Tally navigation
  if (input.showGateway && stage.kind !== 'company') {
    if (stage.kind === 'voucher') {
      const tx = assignment.transactions[stage.index];
      return {
        step: makeStep(
          'gw-vouchers',
          'gateway',
          'Open Vouchers',
          `Click Vouchers (V) on Gateway of Tally to record ${tx.voucherType} (${tx.date}).`,
          'V',
          'gwVouchers',
        ),
        highlightTarget: 'gwVouchers',
        stepLabel: 'Gateway → Vouchers',
      };
    }
    if (stage.kind === 'voucher-type') {
      const vt = assignment.voucherTypes[stage.index];
      return {
        step: makeStep(
          'gw-alter',
          'gateway',
          'Open Alter Menu',
          `Click Alter (A) on Gateway of Tally to configure ${vt.name} voucher numbering.`,
          'A',
          'gwAlter',
        ),
        highlightTarget: 'gwAlter',
        stepLabel: 'Gateway → Alter',
      };
    }
    return {
      step: makeStep(
        'gw-create',
        'gateway',
        'Open Master Creation',
        'Click Create (C) on Gateway of Tally to add the next master.',
        'C',
        'gwCreate',
      ),
      highlightTarget: 'gwCreate',
      stepLabel: 'Gateway → Create',
    };
  }

  // 2. Master Creation / Alteration Menus
  if (input.showMasterMenu && stage.kind !== 'company' && stage.kind !== 'voucher' && stage.kind !== 'voucher-type') {
    const map: Record<string, { target: string; label: string; name: string }> = {
      'stock-group': { target: 'masterStockGroup', label: 'Stock Group', name: assignment.stockGroups[stage.index]?.name ?? '' },
      unit: { target: 'masterUnit', label: 'Unit', name: assignment.units[stage.index]?.symbol ?? '' },
      godown: { target: 'masterGodown', label: 'Godown', name: assignment.godowns[stage.index]?.name ?? '' },
      'stock-item': { target: 'masterStockItem', label: 'Stock Item', name: assignment.stockItems[stage.index]?.name ?? '' },
      ledger: { target: 'masterLedger', label: 'Ledger', name: assignment.ledgers[stage.index]?.ledgerName ?? '' },
    };
    const info = map[stage.kind];
    return {
      step: makeStep(
        `master-${stage.kind}`,
        'master-creation',
        `Select ${info.label}`,
        `Click ${info.label} from List of Masters to create "${info.name}".`,
        'Enter',
        info.target,
      ),
      highlightTarget: info.target,
      stepLabel: `Create → ${info.label}`,
    };
  }

  if (input.showAlterMenu && stage.kind === 'voucher-type') {
    const vt = assignment.voucherTypes[stage.index];
    return {
      step: makeStep(
        'alter-vt',
        'master-alteration',
        'Select Voucher Type',
        `Click Voucher Type in Master Alteration to alter "${vt.name}".`,
        'Enter',
        'alterVoucherType',
      ),
      highlightTarget: 'alterVoucherType',
      stepLabel: 'Alter → Voucher Type',
    };
  }

  // 3. Company Creation (Step 1)
  if (stage.kind === 'company') {
    const c = assignment.company;
    if (!matchesText(input.companyForm.companyName, c.name)) {
      return {
        step: makeStep(
          'co-name',
          'company-creation',
          'Company Name',
          `Type "${c.name}" and press Enter.`,
          'Enter',
          'companyName',
        ),
        highlightTarget: 'companyName',
        stepLabel: 'Step 1 · Company Creation',
      };
    }
    if (!input.companyForm.address?.trim()) {
      return {
        step: makeStep(
          'co-addr',
          'company-creation',
          'Address',
          `Type "${c.address}" in Address.`,
          'Enter',
          'address',
        ),
        highlightTarget: 'address',
        stepLabel: 'Step 1 · Company Creation',
      };
    }
    if (!matchesText(input.companyForm.state, c.state)) {
      return {
        step: makeStep(
          'co-state',
          'company-creation',
          'State',
          `Click State and choose "${c.state}" from List of States.`,
          'Enter',
          'state',
        ),
        highlightTarget: 'state',
        stepLabel: 'Step 1 · Company Creation',
      };
    }
    if (!input.companyForm.email?.trim()) {
      return {
        step: makeStep(
          'co-email',
          'company-creation',
          'E-mail',
          `Enter "${c.email}" in E-mail.`,
          'Enter',
          'email',
        ),
        highlightTarget: 'email',
        stepLabel: 'Step 1 · Company Creation',
      };
    }
    return {
      step: makeStep(
        'co-accept',
        'company-creation',
        'Save Company',
        `Verify FY ${c.financialYear} (${c.fyStartDate}) and click A: Accept (Ctrl+A).`,
        'Ctrl+A',
        'accept',
      ),
      highlightTarget: 'accept',
      stepLabel: 'Step 1 · Company Creation',
    };
  }

  // 4. Step 2 — Inventory Masters
  if (stage.kind === 'stock-group') {
    const sg = assignment.stockGroups[stage.index];
    if (!matchesText(input.sgForm.name, sg.name)) {
      return {
        step: makeStep('sg-name', 'stock-group-creation', 'Stock Group Name', `Type "${sg.name}".`, 'Enter', 'sgName'),
        highlightTarget: 'sgName',
        stepLabel: `Stock Group ${stage.index + 1}/${assignment.stockGroups.length}`,
      };
    }
    if (!matchesText(input.sgForm.under, sg.under)) {
      return {
        step: makeStep('sg-under', 'stock-group-creation', 'Under Group', `Select "${sg.under}".`, 'Enter', 'sgUnder'),
        highlightTarget: 'sgUnder',
        stepLabel: `Stock Group ${stage.index + 1}/${assignment.stockGroups.length}`,
      };
    }
    return {
      step: makeStep('sg-accept', 'stock-group-creation', 'Accept Stock Group', 'Click A: Accept (Ctrl+A) to save.', 'Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: `Stock Group ${stage.index + 1}/${assignment.stockGroups.length}`,
    };
  }

  if (stage.kind === 'unit') {
    const u = assignment.units[stage.index];
    if (!matchesText(input.unitForm.symbol, u.symbol)) {
      return {
        step: makeStep('unit-sym', 'unit-creation', 'Unit Symbol', `Type "${u.symbol}".`, 'Enter', 'unitSymbol'),
        highlightTarget: 'unitSymbol',
        stepLabel: `Unit ${stage.index + 1}/${assignment.units.length}`,
      };
    }
    if (!matchesText(input.unitForm.formalName, u.formalName)) {
      return {
        step: makeStep('unit-formal', 'unit-creation', 'Formal Name', `Type "${u.formalName}".`, 'Enter', 'unitFormal'),
        highlightTarget: 'unitFormal',
        stepLabel: `Unit ${stage.index + 1}/${assignment.units.length}`,
      };
    }
    return {
      step: makeStep('unit-accept', 'unit-creation', 'Accept Unit', 'Click A: Accept (Ctrl+A) to save.', 'Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: `Unit ${stage.index + 1}/${assignment.units.length}`,
    };
  }

  if (stage.kind === 'godown') {
    const g = assignment.godowns[stage.index];
    if (!matchesText(input.gdForm.name, g.name)) {
      return {
        step: makeStep('gd-name', 'godown-creation', 'Godown Name', `Type "${g.name}".`, 'Enter', 'gdName'),
        highlightTarget: 'gdName',
        stepLabel: `Godown ${stage.index + 1}/${assignment.godowns.length}`,
      };
    }
    return {
      step: makeStep('gd-accept', 'godown-creation', 'Accept Godown', 'Click A: Accept (Ctrl+A) to save.', 'Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: `Godown ${stage.index + 1}/${assignment.godowns.length}`,
    };
  }

  if (stage.kind === 'stock-item') {
    const si = assignment.stockItems[stage.index];
    if (!matchesText(input.siForm.name, si.name)) {
      return {
        step: makeStep('si-name', 'stock-item-creation', 'Stock Item Name', `Type "${si.name}".`, 'Enter', 'siName'),
        highlightTarget: 'siName',
        stepLabel: `Stock Item ${stage.index + 1}/${assignment.stockItems.length}`,
      };
    }
    if (!matchesText(input.siForm.underGroup, si.underGroup)) {
      return {
        step: makeStep('si-under', 'stock-item-creation', 'Under Stock Group', `Select "${si.underGroup}".`, 'Enter', 'siUnder'),
        highlightTarget: 'siUnder',
        stepLabel: `Stock Item ${stage.index + 1}/${assignment.stockItems.length}`,
      };
    }
    if (!matchesText(input.siForm.unit, si.unit)) {
      return {
        step: makeStep('si-unit', 'stock-item-creation', 'Units', `Select "${si.unit}".`, 'Enter', 'siUnit'),
        highlightTarget: 'siUnit',
        stepLabel: `Stock Item ${stage.index + 1}/${assignment.stockItems.length}`,
      };
    }
    return {
      step: makeStep('si-accept', 'stock-item-creation', 'Accept Stock Item', 'Click A: Accept (Ctrl+A) to save.', 'Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: `Stock Item ${stage.index + 1}/${assignment.stockItems.length}`,
    };
  }

  // 5. Step 3 — Voucher Type Alteration
  if (stage.kind === 'voucher-type') {
    const vt = assignment.voucherTypes[stage.index];
    if (input.showVtSecondary) {
      if (Number(input.vtDraft.widthOfNumericalPart) !== vt.widthOfNumericalPart) {
        return {
          step: makeStep(
            'vt-width',
            'voucher-type-numbering',
            'Width of Numerical Part',
            `Enter "${vt.widthOfNumericalPart}" so numbers pad as 0001.`,
            'Enter',
            'vtWidth',
          ),
          highlightTarget: 'vtWidth',
          stepLabel: `Alter ${vt.name} · Numbering`,
        };
      }
      if (input.vtDraft.prefillWithZero !== 'Yes') {
        return {
          step: makeStep(
            'vt-zero',
            'voucher-type-numbering',
            'Prefill with zero',
            'Change Prefill with zero to Yes.',
            'Y',
            'vtPrefill',
          ),
          highlightTarget: 'vtPrefill',
          stepLabel: `Alter ${vt.name} · Numbering`,
        };
      }
      if (!matchesText(input.vtDraft.prefix, vt.prefix)) {
        return {
          step: makeStep(
            'vt-prefix',
            'voucher-type-numbering',
            'Prefix Details',
            `Enter "${vt.prefix}" under Prefix Details (01-Apr-2026).`,
            'Enter',
            'vtPrefix',
          ),
          highlightTarget: 'vtPrefix',
          stepLabel: `Alter ${vt.name} · Numbering`,
        };
      }
      return {
        step: makeStep(
          'vt-sec-accept',
          'voucher-type-numbering',
          'Apply Numbering',
          'Click A: Accept (Ctrl+A) to return to Voucher Type Alteration.',
          'Ctrl+A',
          'accept',
        ),
        highlightTarget: 'accept',
        stepLabel: `Alter ${vt.name} · Numbering`,
      };
    }

    if (input.vtDraft.useAdvanceConfig !== 'Yes') {
      return {
        step: makeStep(
          'vt-adv',
          'voucher-type-alteration',
          'Advanced Configuration',
          `Set "Use advanced configuration" to Yes to open numbering details for ${vt.name}.`,
          'Y',
          'vtAdvConfig',
        ),
        highlightTarget: 'vtAdvConfig',
        stepLabel: `Alter ${vt.name} (${stage.index + 1}/${assignment.voucherTypes.length})`,
      };
    }
    if (vt.defaultPrintTitle && !matchesText(input.vtDraft.defaultPrintTitle, vt.defaultPrintTitle)) {
      return {
        step: makeStep(
          'vt-print',
          'voucher-type-alteration',
          'Default Print Title',
          `Type "${vt.defaultPrintTitle}" in Default title to print.`,
          'Enter',
          'vtPrintTitle',
        ),
        highlightTarget: 'vtPrintTitle',
        stepLabel: `Alter ${vt.name}`,
      };
    }
    if (vt.declaration && !matchesText(input.vtDraft.declaration, vt.declaration)) {
      return {
        step: makeStep(
          'vt-decl',
          'voucher-type-alteration',
          'Set Declaration',
          `Type "${vt.declaration}".`,
          'Enter',
          'vtDeclaration',
        ),
        highlightTarget: 'vtDeclaration',
        stepLabel: `Alter ${vt.name}`,
      };
    }
    return {
      step: makeStep(
        'vt-accept',
        'voucher-type-alteration',
        `Save ${vt.name}`,
        'Click A: Accept (Ctrl+A) to save the voucher type alteration.',
        'Ctrl+A',
        'accept',
      ),
      highlightTarget: 'accept',
      stepLabel: `Alter ${vt.name}`,
    };
  }

  // 6. Step 4 — Ledger Creation / Alteration
  if (stage.kind === 'ledger') {
    const led = assignment.ledgers[stage.index];
    if (input.activeFieldKey === 'ledgerName' || !matchesText(input.ledgerForm.ledgerName, led.ledgerName)) {
      return {
        step: makeStep(
          'led-name',
          'ledger-creation',
          led.isAlterExisting ? 'Alter Ledger' : 'Ledger Name',
          `Type "${led.ledgerName}" and press Enter.`,
          'Enter',
          'ledgerName',
        ),
        highlightTarget: 'ledgerName',
        stepLabel: `Ledger ${stage.index + 1}/${assignment.ledgers.length}`,
      };
    }
    if (input.activeFieldKey === 'ledgerUnder' || !matchesText(input.ledgerForm.ledgerUnder, led.primaryGroup)) {
      return {
        step: makeStep(
          'led-under',
          'ledger-creation',
          'Under Group',
          `Select "${led.primaryGroup}" from List of Groups (Arrow keys + Enter).`,
          'Enter',
          'ledgerUnder',
        ),
        highlightTarget: 'ledgerUnder',
        stepLabel: `Ledger ${stage.index + 1}/${assignment.ledgers.length}`,
      };
    }
    if (
      led.openingBalance &&
      (input.activeFieldKey === 'ledgerOpBal' ||
        Math.abs(parseInrAmount(input.ledgerForm.ledgerOpBal || '') - led.openingBalance) > 0.01)
    ) {
      return {
        step: makeStep(
          'led-opbal',
          'ledger-creation',
          'Opening Balance',
          `Type ${formatInr(led.openingBalance)} and press Enter (then pick ${led.openingBalanceType}).`,
          'Enter',
          'ledgerOpBal',
        ),
        highlightTarget: 'ledgerOpBal',
        stepLabel: `Ledger ${stage.index + 1}/${assignment.ledgers.length}`,
      };
    }
    if (
      led.openingBalance &&
      led.openingBalanceType &&
      (input.activeFieldKey === 'ledgerOpBalType' ||
        (input.ledgerForm.ledgerOpBalType || 'Dr') !== led.openingBalanceType)
    ) {
      return {
        step: makeStep(
          'led-opbal-type',
          'ledger-creation',
          'Select Dr / Cr',
          `Choose "${led.openingBalanceType}" beside the Opening Balance, then press Ctrl+A to accept.`,
          'Enter',
          'ledgerOpBalType',
        ),
        highlightTarget: 'ledgerOpBalType',
        stepLabel: `Ledger ${stage.index + 1}/${assignment.ledgers.length}`,
      };
    }
    return {
      step: makeStep(
        'led-accept',
        'ledger-creation',
        'Save Ledger',
        'Press Ctrl+A or click A: Accept to save this ledger.',
        'Ctrl+A',
        'accept',
      ),
      highlightTarget: 'accept',
      stepLabel: `Ledger ${stage.index + 1}/${assignment.ledgers.length}`,
    };
  }

  // 7. Step 5 — Vouchers (Item Invoice, Accounting Voucher, Order/Note/Rejection, Stock Journal, Physical Stock)
  const tx = assignment.transactions[stage.index];
  if (!tx) return null;

  const isStandardShortcut = ['F4', 'F5', 'F6', 'F7', 'F8', 'F9'].includes(tx.shortcut);
  if (input.vchType !== tx.voucherType) {
    return {
      step: makeStep(
        'vch-switch',
        'order-voucher',
        `Switch to ${tx.voucherType}`,
        isStandardShortcut
          ? `Click ${tx.shortcut}: ${tx.voucherType} on the right bar (or press ${tx.shortcut}).`
          : `Click F10: Other Vouchers on the right bar and select "${tx.voucherType}" (${tx.shortcut}).`,
        tx.shortcut,
        isStandardShortcut ? `vchKey-${tx.shortcut}` : 'vchKey-F10',
      ),
      highlightTarget: isStandardShortcut ? `vchKey-${tx.shortcut}` : 'vchKey-F10',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
    };
  }

  if (isItemInvoiceOrderTx(tx.voucherType)) {
    if (normalizeDateToken(input.vchDate) !== normalizeDateToken(tx.date)) {
      return {
        step: makeStep('inv-date', 'voucher-journal', 'Voucher Date', `Set date to ${tx.date} (click date or press F2).`, 'F2', 'invDate'),
        highlightTarget: 'invDate',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    if (tx.partyLedger && !matchesText(input.invParty, tx.partyLedger)) {
      return {
        step: makeStep('inv-party', 'voucher-journal', 'Party A/c Name', `Select "${tx.partyLedger}".`, 'Enter', 'invParty'),
        highlightTarget: 'invParty',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    if (tx.accountingLedger && !matchesText(input.invAcctLedger, tx.accountingLedger)) {
      return {
        step: makeStep('inv-acct', 'voucher-journal', `${tx.voucherType} Ledger`, `Select "${tx.accountingLedger}".`, 'Enter', 'invAcct'),
        highlightTarget: 'invAcct',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    const firstExpected = tx.items?.[0];
    if (firstExpected && !matchesText(input.invLines[0]?.itemName, firstExpected.itemName)) {
      return {
        step: makeStep('inv-item-0', 'voucher-journal', 'Name of Item', `Select "${firstExpected.itemName}" and enter qty ${firstExpected.quantity} @ ₹${formatInr(firstExpected.rate)} (${firstExpected.godown}).`, 'Enter', 'invItem-0'),
        highlightTarget: 'invItem-0',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    return {
      step: makeStep(
        'inv-accept',
        'voucher-journal',
        `Save ${tx.voucherType}`,
        `${tx.note ? `${tx.note} ` : ''}Click A: Accept (Ctrl+A) to save.`,
        'Ctrl+A',
        'accept',
      ),
      highlightTarget: 'accept',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
    };
  }

  if (isAccountingOrderTx(tx.voucherType)) {
    if (normalizeDateToken(input.vchDate) !== normalizeDateToken(tx.date)) {
      return {
        step: makeStep('vch-date', 'voucher-payment', 'Voucher Date', `Set date to ${tx.date} (press F2).`, 'F2', 'vchDate'),
        highlightTarget: 'vchDate',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    const l0 = input.acctLines[0];
    const l1 = input.acctLines[1];
    if (l0 && tx.partyLedger && !matchesText(l0.ledger, tx.partyLedger)) {
      return {
        step: makeStep('vch-l0', 'voucher-payment', 'Select Party Ledger', `Choose "${tx.partyLedger}" (${l0.side}).`, 'Enter', `vchLedger-${l0.id}`),
        highlightTarget: `vchLedger-${l0.id}`,
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    if (l0 && tx.amount && Math.abs(parseInrAmount(l0.amount) - tx.amount) > 0.01) {
      return {
        step: makeStep('vch-a0', 'voucher-payment', 'Enter Amount', `Enter ₹${formatInr(tx.amount)}${tx.instrumentNo ? ` (Cheque No. ${tx.instrumentNo})` : ''}.`, 'Enter', `vchAmount-${l0.id}`),
        highlightTarget: `vchAmount-${l0.id}`,
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    if (l1 && tx.bankAccount && !matchesText(l1.ledger, tx.bankAccount)) {
      return {
        step: makeStep('vch-l1', 'voucher-payment', 'Select Bank Account', `Choose "${tx.bankAccount}" (${l1.side}).`, 'Enter', `vchLedger-${l1.id}`),
        highlightTarget: `vchLedger-${l1.id}`,
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    if (l1 && tx.amount && Math.abs(parseInrAmount(l1.amount) - tx.amount) > 0.01) {
      return {
        step: makeStep('vch-a1', 'voucher-payment', 'Confirm Amount', `Enter ₹${formatInr(tx.amount)} to balance the entry.`, 'Enter', `vchAmount-${l1.id}`),
        highlightTarget: `vchAmount-${l1.id}`,
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
      };
    }
    return {
      step: makeStep(
        'vch-accept',
        'voucher-payment',
        `Save ${tx.voucherType}`,
        `Cheque No. ${tx.instrumentNo ?? ''} · Bill Ref: ${tx.billRef ?? ''}. Click A: Accept (Ctrl+A).`,
        'Ctrl+A',
        'accept',
      ),
      highlightTarget: 'accept',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
    };
  }

  if (tx.voucherType === 'Stock Journal') {
    const src0 = tx.sourceItems?.[0];
    const dst0 = tx.destinationItems?.[0];
    if (src0 && !matchesText(input.ordDraft.sourceItems[0]?.itemName, src0.itemName)) {
      return {
        step: makeStep('sj-src', 'stock-journal', 'Source (Consumption)', `Enter ${src0.quantity} ${src0.itemName} from ${src0.godown}.`, 'Enter', 'sjSrcItem-0'),
        highlightTarget: 'sjSrcItem-0',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · Stock Journal`,
      };
    }
    if (dst0 && !matchesText(input.ordDraft.destinationItems[0]?.itemName, dst0.itemName)) {
      return {
        step: makeStep('sj-dst', 'stock-journal', 'Destination (Production)', `Enter ${dst0.quantity} ${dst0.itemName} to ${dst0.godown}.`, 'Enter', 'sjDstItem-0'),
        highlightTarget: 'sjDstItem-0',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · Stock Journal`,
      };
    }
    return {
      step: makeStep('sj-accept', 'stock-journal', 'Save Stock Journal', 'Verify both sides match and click A: Accept (Ctrl+A).', 'Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · Stock Journal`,
    };
  }

  if (tx.voucherType === 'Physical Stock') {
    const p0 = tx.physicalItems?.[0];
    if (p0 && !matchesText(input.ordDraft.physicalItems[0]?.itemName, p0.itemName)) {
      return {
        step: makeStep('ps-item', 'physical-stock', 'Physical Count', 'Enter counted items: 45 TV (Warehouse) & 40 Washing Machine (Shop).', 'Enter', 'psItem-0'),
        highlightTarget: 'psItem-0',
        stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · Physical Stock`,
      };
    }
    return {
      step: makeStep('ps-accept', 'physical-stock', 'Save Physical Stock', 'Confirm variances (-3 TV, -2 WM) and click A: Accept (Ctrl+A).', 'Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · Physical Stock`,
    };
  }

  // Order / Note / Rejection voucher
  if (tx.partyLedger && !matchesText(input.ordDraft.partyLedger, tx.partyLedger)) {
    return {
      step: makeStep('ord-party', 'order-voucher', 'Select Party', `Choose "${tx.partyLedger}".`, 'Enter', 'ordParty'),
      highlightTarget: 'ordParty',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
    };
  }
  if (
    tx.voucherType !== 'Rejections Out' &&
    tx.voucherType !== 'Rejections In' &&
    tx.accountingLedger &&
    !matchesText(input.ordDraft.accountingLedger, tx.accountingLedger)
  ) {
    return {
      step: makeStep('ord-acct', 'order-voucher', 'Select Ledger', `Choose "${tx.accountingLedger}".`, 'Enter', 'ordAcct'),
      highlightTarget: 'ordAcct',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
    };
  }
  const firstItem = tx.items?.[0];
  if (firstItem && !matchesText(input.ordDraft.items[0]?.itemName, firstItem.itemName)) {
    return {
      step: makeStep(
        'ord-item',
        'order-voucher',
        'Enter Item Details',
        `Enter ${firstItem.quantity} ${firstItem.itemName} @ ₹${formatInr(firstItem.rate)} (${firstItem.godown}).`,
        'Enter',
        'ordItem-0',
      ),
      highlightTarget: 'ordItem-0',
      stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
    };
  }

  return {
    step: makeStep(
      'ord-accept',
      'order-voucher',
      `Save ${tx.voucherType}`,
      `${tx.note ? `${tx.note} ` : ''}Click A: Accept (Ctrl+A) to save.`,
      'Ctrl+A',
      'accept',
    ),
    highlightTarget: 'accept',
    stepLabel: `Voucher ${tx.order}/${assignment.transactions.length} · ${tx.voucherType}`,
  };
}
