import type { DemoStep, ScreenType } from '../types/demo';
import type { InventoryAssignment, VoucherKind } from '../types/assignments';
import {
  formatInr,
  normalizeDateToken,
  normalizeLabel,
  parseInrAmount,
} from './assignmentsEngine';
import { parseQty, type InvoiceDraftLine } from './inventoryEngine';
import type { TallyVoucherLine } from '../components/tally/TallyAccountingVoucherScreen';

export type InventoryLabStage =
  | { kind: 'company' }
  | { kind: 'ledger'; index: number }
  | { kind: 'unit'; index: number }
  | { kind: 'stock-group'; index: number }
  | { kind: 'stock-category'; index: number }
  | { kind: 'godown'; index: number }
  | { kind: 'stock-item'; index: number }
  | { kind: 'voucher'; index: number }
  | { kind: 'complete' };

export interface WalkthroughGuideResult {
  step: DemoStep;
  highlightTarget: string;
  stepLabel: string;
  noteText?: string;
}

export interface InventoryWalkthroughInput {
  stage: InventoryLabStage;
  showGateway: boolean;
  showMasterMenu: boolean;
  assignment: InventoryAssignment;
  companyForm: Record<string, string>;
  ledgerForm: Record<string, string>;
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
  sgForm: { name: string; alias: string; under: string; addQuantities: 'Yes' | 'No' };
  scForm: { name: string; alias: string; under: string };
  gdForm: { name: string; alias: string; under: string };
  siForm: {
    name: string;
    alias: string;
    underGroup: string;
    category: string;
    unit: string;
  };
  vchType: VoucherKind;
  vchDate: string;
  invParty: string;
  invAcctLedger: string;
  invLines: InvoiceDraftLine[];
  acctLines: TallyVoucherLine[];
  allocRowIndex: number | null;
  /** Explicit committed field cursor so typed values wait for Enter before advancing. */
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

/**
 * Returns the ordered sequence of field keys for the current Inventory Lab stage.
 * Used for explicit Enter-to-commit progression and auto-opening side lists.
 */
export function getInventoryFieldSequence(
  stage: InventoryLabStage,
  assignment: InventoryAssignment,
  acctLines: TallyVoucherLine[],
): string[] {
  if (stage.kind === 'complete') return [];

  if (stage.kind === 'company') {
    const seq = ['companyName'];
    if (assignment.company.address.trim()) seq.push('address');
    if (assignment.company.email.trim()) seq.push('email');
    seq.push('fyFrom', 'accept');
    return seq;
  }

  if (stage.kind === 'ledger') return ['ledgerName', 'ledgerUnder', 'accept'];

  if (stage.kind === 'unit') {
    const expected = assignment.units[stage.index];
    if (!expected) return ['accept'];
    if (expected.unitType === 'Simple') {
      const seq = ['unitType', 'unitSymbol'];
      if (expected.formalName.trim()) seq.push('unitFormal');
      seq.push('unitDecimals', 'accept');
      return seq;
    }
    return ['unitType', 'unitFirst', 'unitConv', 'unitSecond', 'accept'];
  }

  if (stage.kind === 'stock-group') return ['sgName', 'sgUnder', 'accept'];
  if (stage.kind === 'stock-category') return ['scName', 'scUnder', 'accept'];
  if (stage.kind === 'godown') return ['gdName', 'accept'];

  if (stage.kind === 'stock-item') {
    const seq = ['siName', 'siUnder'];
    if (assignment.hasStockCategories) seq.push('siCategory');
    seq.push('siUnit', 'accept');
    return seq;
  }

  // Voucher stage
  const tx = assignment.transactions[stage.index];
  if (!tx) return ['accept'];

  if (tx.entryMode === 'accounting') {
    const seq: string[] = ['vchTypeBadge', 'vchDate'];
    const totalExpected = (tx.debitLines?.length ?? 0) + (tx.creditLines?.length ?? 0);
    for (let i = 0; i < totalExpected; i++) {
      const lineId = acctLines[i]?.id ?? `al-${i + 1}`;
      seq.push(`vchLedger-${lineId}`, `vchAmount-${lineId}`);
    }
    seq.push('accept');
    return seq;
  }

  const seq: string[] = ['invTypeBadge', 'invDate', 'invParty', 'invAcct'];
  const items = tx.items ?? [];
  for (let i = 0; i < items.length; i++) {
    seq.push(`invItem-${i}`);
    if (assignment.hasGodowns && items[i].godownAllocations?.length) {
      seq.push(`invGodownBtn-${i}`);
    }
    seq.push(`invQty-${i}`, `invRate-${i}`);
  }
  seq.push('accept');
  return seq;
}

/**
 * Validates the currently active field on Enter. Returns null when valid,
 * or a plain-language error string shown inside the peach instruction card.
 */
export function validateInventoryField(
  fieldKey: string,
  input: InventoryWalkthroughInput,
): string | null {
  const { stage, assignment } = input;
  if (stage.kind === 'complete') return null;

  if (stage.kind === 'company') {
    const { company } = assignment;
    if (fieldKey === 'companyName' && !matchesText(input.companyForm.companyName, company.name)) {
      return `Enter Company Name exactly as "${company.name}".`;
    }
    if (fieldKey === 'address' && !matchesText(input.companyForm.address, company.address)) {
      return `Enter Address as "${company.address}".`;
    }
    if (fieldKey === 'email' && !matchesText(input.companyForm.email, company.email)) {
      return `Enter E-mail as "${company.email}".`;
    }
    return null;
  }

  if (stage.kind === 'ledger') {
    const exp = assignment.ledgers[stage.index];
    if (fieldKey === 'ledgerName' && !matchesText(input.ledgerForm.ledgerName, exp.ledgerName)) {
      return `Ledger Name should be "${exp.ledgerName}".`;
    }
    if (fieldKey === 'ledgerUnder' && !matchesText(input.ledgerForm.ledgerUnder, exp.primaryGroup)) {
      return `Select Under Group as "${exp.primaryGroup}".`;
    }
    return null;
  }

  if (stage.kind === 'unit') {
    const exp = assignment.units[stage.index];
    if (fieldKey === 'unitType' && input.unitForm.unitType !== exp.unitType) {
      return `Change Type to "${exp.unitType}".`;
    }
    if (fieldKey === 'unitSymbol' && !matchesText(input.unitForm.symbol, exp.symbol)) {
      return `Unit Symbol should be "${exp.symbol}".`;
    }
    if (fieldKey === 'unitFormal' && exp.formalName && !matchesText(input.unitForm.formalName, exp.formalName)) {
      return `Formal Name should be "${exp.formalName}".`;
    }
    if (fieldKey === 'unitDecimals') {
      const dec = Number(input.unitForm.decimalPlaces);
      if (!Number.isInteger(dec) || dec !== exp.decimalPlaces) {
        return `Set Number of decimal places to "${exp.decimalPlaces}".`;
      }
    }
    if (fieldKey === 'unitFirst' && !matchesText(input.unitForm.firstUnit, exp.firstUnit ?? '')) {
      return `Select First unit as "${exp.firstUnit}".`;
    }
    if (fieldKey === 'unitConv' && Number(input.unitForm.conversion) !== exp.conversion) {
      return `Set Conversion to "${exp.conversion}".`;
    }
    if (fieldKey === 'unitSecond' && !matchesText(input.unitForm.secondUnit, exp.secondUnit ?? '')) {
      return `Select Second unit as "${exp.secondUnit}".`;
    }
    return null;
  }

  if (stage.kind === 'stock-group') {
    const exp = assignment.stockGroups[stage.index];
    if (fieldKey === 'sgName' && !matchesText(input.sgForm.name, exp.name)) {
      return `Stock Group Name should be "${exp.name}".`;
    }
    if (fieldKey === 'sgUnder' && !matchesText(input.sgForm.under, exp.under)) {
      return `Select Under as "${exp.under}".`;
    }
    return null;
  }

  if (stage.kind === 'stock-category') {
    const exp = assignment.stockCategories[stage.index];
    if (fieldKey === 'scName' && !matchesText(input.scForm.name, exp.name)) {
      return `Stock Category Name should be "${exp.name}".`;
    }
    if (fieldKey === 'scUnder' && !matchesText(input.scForm.under, exp.under)) {
      return `Select Under as "${exp.under}".`;
    }
    return null;
  }

  if (stage.kind === 'godown') {
    const exp = assignment.godowns[stage.index];
    if (fieldKey === 'gdName' && !matchesText(input.gdForm.name, exp.name)) {
      return `Godown Name should be "${exp.name}".`;
    }
    return null;
  }

  if (stage.kind === 'stock-item') {
    const exp = assignment.stockItems[stage.index];
    if (fieldKey === 'siName' && !matchesText(input.siForm.name, exp.name)) {
      return `Stock Item Name should be "${exp.name}".`;
    }
    if (fieldKey === 'siUnder' && !matchesText(input.siForm.underGroup, exp.underGroup)) {
      return `Select Stock Group as "${exp.underGroup}".`;
    }
    if (fieldKey === 'siCategory') {
      const cat = exp.category ?? 'Not Applicable';
      if (!matchesText(input.siForm.category, cat)) {
        return `Select Stock Category as "${cat}".`;
      }
    }
    if (fieldKey === 'siUnit' && !matchesText(input.siForm.unit, exp.unit)) {
      return `Select Unit as "${exp.unit}".`;
    }
    return null;
  }

  if (stage.kind === 'voucher') {
    const tx = assignment.transactions[stage.index];
    if (tx.entryMode === 'accounting') {
      if (fieldKey === 'vchTypeBadge' && input.vchType !== tx.voucherType) {
        return `Switch voucher type to ${tx.voucherType} (${tx.shortcut}).`;
      }
      if (fieldKey === 'vchDate' && normalizeDateToken(input.vchDate) !== normalizeDateToken(tx.date)) {
        return `Set Date to "${tx.date}".`;
      }
      const expLines = [
        ...(tx.debitLines ?? []).map((l) => ({ side: 'Dr' as const, ...l })),
        ...(tx.creditLines ?? []).map((l) => ({ side: 'Cr' as const, ...l })),
      ];
      const idx = input.acctLines.findIndex(
        (l) => fieldKey === `vchLedger-${l.id}` || fieldKey === `vchAmount-${l.id}`,
      );
      if (idx >= 0 && expLines[idx]) {
        const exp = expLines[idx];
        const act = input.acctLines[idx];
        if (fieldKey.startsWith('vchLedger-') && !matchesText(act.ledger, exp.ledger)) {
          return `Select ${exp.side} ledger as "${exp.ledger}".`;
        }
        if (fieldKey.startsWith('vchAmount-')) {
          const amt = parseInrAmount(act.amount);
          if (!Number.isFinite(amt) || Math.abs(amt - exp.amount) >= 0.01) {
            return `Enter amount ₹${formatInr(exp.amount)} for ${exp.ledger}.`;
          }
        }
      }
      return null;
    }

    // Item Invoice mode
    if (fieldKey === 'invTypeBadge' && input.vchType !== tx.voucherType) {
      return `Switch voucher type to ${tx.voucherType} (${tx.shortcut}).`;
    }
    if (fieldKey === 'invDate' && normalizeDateToken(input.vchDate) !== normalizeDateToken(tx.date)) {
      return `Set Date to "${tx.date}".`;
    }
    if (fieldKey === 'invParty' && !matchesText(input.invParty, tx.partyLedger ?? '')) {
      return `Select Party A/c name as "${tx.partyLedger}".`;
    }
    if (fieldKey === 'invAcct' && !matchesText(input.invAcctLedger, tx.accountingLedger ?? '')) {
      return `Select ledger as "${tx.accountingLedger}".`;
    }
    const items = tx.items ?? [];
    const itemMatch = fieldKey.match(/^invItem-(\d+)$/);
    if (itemMatch) {
      const i = Number(itemMatch[1]);
      const exp = items[i];
      if (exp && !matchesText(input.invLines[i]?.itemName, exp.itemName)) {
        return `Select Stock Item as "${exp.itemName}".`;
      }
    }
    const qtyMatch = fieldKey.match(/^invQty-(\d+)$/);
    if (qtyMatch) {
      const i = Number(qtyMatch[1]);
      const exp = items[i];
      const q = parseQty(input.invLines[i]?.quantity ?? '');
      if (exp && (!Number.isFinite(q) || Math.abs(q - exp.quantity) >= 0.001)) {
        return `Quantity should be ${exp.quantity} ${exp.unit}.`;
      }
    }
    const rateMatch = fieldKey.match(/^invRate-(\d+)$/);
    if (rateMatch) {
      const i = Number(rateMatch[1]);
      const exp = items[i];
      const r = parseInrAmount(input.invLines[i]?.rate ?? '');
      if (exp && (!Number.isFinite(r) || Math.abs(r - exp.rate) >= 0.01)) {
        return `Rate should be ₹${formatInr(exp.rate)} per ${exp.unit}.`;
      }
    }
  }

  return null;
}

/**
 * Generates the floating peach instruction card + curved blue arrow metadata for the
 * explicit `activeFieldKey` (so typed inputs never jump away before Enter is pressed).
 */
export function computeInventoryWalkthroughGuide(
  input: InventoryWalkthroughInput,
): WalkthroughGuideResult | null {
  const { stage, showGateway, showMasterMenu, assignment } = input;
  if (stage.kind === 'complete') return null;

  /* 1. Gateway of Tally */
  if (stage.kind !== 'company' && showGateway) {
    if (stage.kind === 'voucher') {
      return {
        step: makeStep(
          `${assignment.id}-gw-vouchers`,
          'gateway',
          'Open Vouchers',
          'Press V or Enter on Gateway of Tally to record the transaction.',
          'V / Enter',
          'gwVouchers',
        ),
        highlightTarget: 'gwVouchers',
        stepLabel: 'Gateway of Tally',
      };
    }
    return {
      step: makeStep(
        `${assignment.id}-gw-create`,
        'gateway',
        'Open Master Creation',
        'Press C or Enter on Gateway of Tally.',
        'C / Enter',
        'gwCreate',
      ),
      highlightTarget: 'gwCreate',
      stepLabel: 'Gateway of Tally',
    };
  }

  /* 2. List of Masters Menu */
  if (stage.kind !== 'company' && showMasterMenu && stage.kind !== 'voucher') {
    const map: Record<
      Exclude<InventoryLabStage['kind'], 'company' | 'voucher' | 'complete'>,
      { target: string; label: string; name: string }
    > = {
      ledger: {
        target: 'masterLedger',
        label: 'Ledger',
        name: assignment.ledgers[stage.kind === 'ledger' ? stage.index : 0]?.ledgerName ?? '',
      },
      unit: {
        target: 'masterUnit',
        label: 'Unit',
        name: assignment.units[stage.kind === 'unit' ? stage.index : 0]?.symbol ?? '',
      },
      'stock-group': {
        target: 'masterStockGroup',
        label: 'Stock Group',
        name: assignment.stockGroups[stage.kind === 'stock-group' ? stage.index : 0]?.name ?? '',
      },
      'stock-category': {
        target: 'masterStockCategory',
        label: 'Stock Category',
        name: assignment.stockCategories[stage.kind === 'stock-category' ? stage.index : 0]?.name ?? '',
      },
      godown: {
        target: 'masterGodown',
        label: 'Godown',
        name: assignment.godowns[stage.kind === 'godown' ? stage.index : 0]?.name ?? '',
      },
      'stock-item': {
        target: 'masterStockItem',
        label: 'Stock Item',
        name: assignment.stockItems[stage.kind === 'stock-item' ? stage.index : 0]?.name ?? '',
      },
    };
    const meta = map[stage.kind];
    return {
      step: makeStep(
        `${assignment.id}-master-${stage.kind}`,
        'master-creation',
        `Select ${meta.label}`,
        `Press Enter or click "${meta.label}" to create "${meta.name}".`,
        'Enter',
        meta.target,
      ),
      highlightTarget: meta.target,
      stepLabel: 'Master Creation',
    };
  }

  // If the Godown Allocations modal is open, guide right inside it
  if (stage.kind === 'voucher' && assignment.hasGodowns && input.allocRowIndex !== null) {
    const tx = assignment.transactions[stage.index];
    const expItem = (tx.items ?? [])[input.allocRowIndex] ?? (tx.items ?? [])[0];
    const desc =
      expItem?.godownAllocations
        ?.map((g) => `${g.godown}: ${g.quantity} ${expItem.unit} @ ₹${formatInr(g.rate)}`)
        .join(', ') ?? '';
    return {
      step: makeStep(
        `${tx.id}-ga-${input.allocRowIndex}`,
        'item-invoice-voucher',
        'Allocate Godown & Qty',
        desc
          ? `Set ${desc}, then press Enter to accept.`
          : 'Enter Godown, Quantity, and Rate, then press Enter to accept.',
        'Enter',
        'gaAccept',
      ),
      highlightTarget: 'gaAccept',
      stepLabel: `Voucher ${tx.order} of ${assignment.transactions.length} · Godown`,
      noteText: expItem?.sourceNote ?? tx.note,
    };
  }

  const key = input.activeFieldKey;

  /* 3. Company Creation */
  if (stage.kind === 'company') {
    const { company } = assignment;
    const label = 'Company Setup';
    if (key === 'companyName') {
      return {
        step: makeStep(`${assignment.id}-co-name`, 'company-creation', 'Enter Company Name', `Type "${company.name}" and press Enter.`, 'Enter', 'companyName'),
        highlightTarget: 'companyName',
        stepLabel: label,
      };
    }
    if (key === 'address') {
      return {
        step: makeStep(`${assignment.id}-co-addr`, 'company-creation', 'Enter Address', `Type "${company.address}" and press Enter.`, 'Enter', 'address'),
        highlightTarget: 'address',
        stepLabel: label,
      };
    }
    if (key === 'email') {
      return {
        step: makeStep(`${assignment.id}-co-email`, 'company-creation', 'Enter E-mail', `Type "${company.email}" and press Enter.`, 'Enter', 'email'),
        highlightTarget: 'email',
        stepLabel: label,
      };
    }
    if (key === 'fyFrom') {
      return {
        step: makeStep(`${assignment.id}-co-fy`, 'company-creation', 'Set Financial Year Date', `Press Enter to set "${company.fyStartDate}" (FY ${company.financialYear}).`, 'Enter', 'fyFrom'),
        highlightTarget: 'fyFrom',
        stepLabel: label,
      };
    }
    return {
      step: makeStep(`${assignment.id}-co-accept`, 'company-creation', 'Accept Company Creation', 'Press Enter or Ctrl+A to save and continue.', 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: label,
    };
  }

  /* 4. Ledger Creation */
  if (stage.kind === 'ledger') {
    const exp = assignment.ledgers[stage.index];
    const label = `Ledger ${stage.index + 1} of ${assignment.ledgers.length}`;
    if (key === 'ledgerName') {
      return {
        step: makeStep(`${exp.id}-name`, 'ledger-creation', 'Enter Ledger Name', `Type "${exp.ledgerName}" and press Enter.`, 'Enter', 'ledgerName'),
        highlightTarget: 'ledgerName',
        stepLabel: label,
      };
    }
    if (key === 'ledgerUnder') {
      return {
        step: makeStep(`${exp.id}-under`, 'ledger-creation', 'Select Under Group', `Type or use Arrow keys to pick "${exp.primaryGroup}", then press Enter.`, 'Enter', 'ledgerUnder'),
        highlightTarget: 'ledgerUnder',
        stepLabel: label,
      };
    }
    return {
      step: makeStep(`${exp.id}-accept`, 'ledger-creation', 'Accept Ledger', `Press Enter or Ctrl+A to save "${exp.ledgerName}".`, 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: label,
    };
  }

  /* 5. Unit Creation */
  if (stage.kind === 'unit') {
    const exp = assignment.units[stage.index];
    const label = `Unit ${stage.index + 1} of ${assignment.units.length}`;
    if (key === 'unitType') {
      return {
        step: makeStep(`${exp.id}-type`, 'unit-creation', 'Select Unit Type', `Choose "${exp.unitType}" and press Enter.`, 'Enter', 'unitType'),
        highlightTarget: 'unitType',
        stepLabel: label,
      };
    }
    if (key === 'unitSymbol') {
      return {
        step: makeStep(`${exp.id}-sym`, 'unit-creation', 'Enter Unit Symbol', `Type "${exp.symbol}" and press Enter.`, 'Enter', 'unitSymbol'),
        highlightTarget: 'unitSymbol',
        stepLabel: label,
      };
    }
    if (key === 'unitFormal') {
      return {
        step: makeStep(`${exp.id}-formal`, 'unit-creation', 'Enter Formal Name', `Type "${exp.formalName}" and press Enter.`, 'Enter', 'unitFormal'),
        highlightTarget: 'unitFormal',
        stepLabel: label,
      };
    }
    if (key === 'unitDecimals') {
      return {
        step: makeStep(
          `${exp.id}-dec`,
          'unit-creation',
          'Set Decimal Places',
          `Type "${exp.decimalPlaces}" and press Enter.`,
          'Enter',
          'unitDecimals',
          exp.decimalPlaces > 0 ? 'Decimal places allow entries like 30.750 Ltr.' : undefined,
        ),
        highlightTarget: 'unitDecimals',
        stepLabel: label,
      };
    }
    if (key === 'unitFirst') {
      return {
        step: makeStep(`${exp.id}-first`, 'unit-creation', 'Select First Unit', `Pick "${exp.firstUnit}" from the side list and press Enter.`, 'Enter', 'unitFirst'),
        highlightTarget: 'unitFirst',
        stepLabel: label,
      };
    }
    if (key === 'unitConv') {
      return {
        step: makeStep(`${exp.id}-conv`, 'unit-creation', 'Enter Conversion', `Type "${exp.conversion}" (1 ${exp.firstUnit} of ${exp.conversion} ${exp.secondUnit}) and press Enter.`, 'Enter', 'unitConv'),
        highlightTarget: 'unitConv',
        stepLabel: label,
      };
    }
    if (key === 'unitSecond') {
      return {
        step: makeStep(`${exp.id}-sec`, 'unit-creation', 'Select Second Unit', `Pick "${exp.secondUnit}" from the side list and press Enter.`, 'Enter', 'unitSecond'),
        highlightTarget: 'unitSecond',
        stepLabel: label,
      };
    }
    return {
      step: makeStep(`${exp.id}-accept`, 'unit-creation', 'Accept Unit', `Press Enter or Ctrl+A to save "${exp.symbol}".`, 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: label,
    };
  }

  /* 6. Stock Group */
  if (stage.kind === 'stock-group') {
    const exp = assignment.stockGroups[stage.index];
    const label = `Stock Group ${stage.index + 1} of ${assignment.stockGroups.length}`;
    if (key === 'sgName') {
      return {
        step: makeStep(`${exp.id}-name`, 'stock-group-creation', 'Enter Stock Group Name', `Type "${exp.name}" and press Enter.`, 'Enter', 'sgName'),
        highlightTarget: 'sgName',
        stepLabel: label,
      };
    }
    if (key === 'sgUnder') {
      return {
        step: makeStep(`${exp.id}-under`, 'stock-group-creation', 'Select Under Group', `Pick "${exp.under}" from the side list and press Enter.`, 'Enter', 'sgUnder'),
        highlightTarget: 'sgUnder',
        stepLabel: label,
      };
    }
    return {
      step: makeStep(`${exp.id}-accept`, 'stock-group-creation', 'Accept Stock Group', `Press Enter or Ctrl+A to save "${exp.name}".`, 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: label,
    };
  }

  /* 7. Stock Category */
  if (stage.kind === 'stock-category') {
    const exp = assignment.stockCategories[stage.index];
    const label = `Stock Category ${stage.index + 1} of ${assignment.stockCategories.length}`;
    if (key === 'scName') {
      return {
        step: makeStep(`${exp.id}-name`, 'stock-category-creation', 'Enter Category Name', `Type "${exp.name}" and press Enter.`, 'Enter', 'scName'),
        highlightTarget: 'scName',
        stepLabel: label,
      };
    }
    if (key === 'scUnder') {
      return {
        step: makeStep(`${exp.id}-under`, 'stock-category-creation', 'Select Under Category', `Pick "${exp.under}" from the side list and press Enter.`, 'Enter', 'scUnder'),
        highlightTarget: 'scUnder',
        stepLabel: label,
      };
    }
    return {
      step: makeStep(`${exp.id}-accept`, 'stock-category-creation', 'Accept Stock Category', `Press Enter or Ctrl+A to save "${exp.name}".`, 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: label,
    };
  }

  /* 8. Godown */
  if (stage.kind === 'godown') {
    const exp = assignment.godowns[stage.index];
    const label = `Godown ${stage.index + 1} of ${assignment.godowns.length}`;
    if (key === 'gdName') {
      return {
        step: makeStep(`${exp.id}-name`, 'godown-creation', 'Enter Godown Name', `Type "${exp.name}" and press Enter.`, 'Enter', 'gdName'),
        highlightTarget: 'gdName',
        stepLabel: label,
      };
    }
    return {
      step: makeStep(`${exp.id}-accept`, 'godown-creation', 'Accept Godown', `Press Enter or Ctrl+A to save "${exp.name}".`, 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: label,
    };
  }

  /* 9. Stock Item */
  if (stage.kind === 'stock-item') {
    const exp = assignment.stockItems[stage.index];
    const label = `Stock Item ${stage.index + 1} of ${assignment.stockItems.length}`;
    if (key === 'siName') {
      return {
        step: makeStep(`${exp.id}-name`, 'stock-item-creation', 'Enter Stock Item Name', `Type "${exp.name}" and press Enter.`, 'Enter', 'siName'),
        highlightTarget: 'siName',
        stepLabel: label,
      };
    }
    if (key === 'siUnder') {
      return {
        step: makeStep(`${exp.id}-under`, 'stock-item-creation', 'Select Stock Group', `Pick "${exp.underGroup}" from the side list and press Enter.`, 'Enter', 'siUnder'),
        highlightTarget: 'siUnder',
        stepLabel: label,
      };
    }
    if (key === 'siCategory') {
      const cat = exp.category ?? 'Not Applicable';
      return {
        step: makeStep(`${exp.id}-cat`, 'stock-item-creation', 'Select Stock Category', `Pick "${cat}" from the side list and press Enter.`, 'Enter', 'siCategory'),
        highlightTarget: 'siCategory',
        stepLabel: label,
      };
    }
    if (key === 'siUnit') {
      return {
        step: makeStep(`${exp.id}-unit`, 'stock-item-creation', 'Select Unit of Measure', `Pick "${exp.unit}" from the side list and press Enter.`, 'Enter', 'siUnit'),
        highlightTarget: 'siUnit',
        stepLabel: label,
      };
    }
    return {
      step: makeStep(`${exp.id}-accept`, 'stock-item-creation', 'Accept Stock Item', `Press Enter or Ctrl+A to save "${exp.name}".`, 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: label,
    };
  }

  /* 10. Vouchers */
  const tx = assignment.transactions[stage.index];
  const vchLabel = `Voucher ${tx.order} of ${assignment.transactions.length}`;
  const noteText = tx.note;

  if (tx.entryMode === 'accounting') {
    const screenType: ScreenType = tx.voucherType === 'Payment' ? 'voucher-payment' : 'voucher-journal';
    if (key === 'vchTypeBadge') {
      return {
        step: makeStep(`${tx.id}-type`, screenType, `Switch to ${tx.voucherType}`, `Press ${tx.shortcut} or Enter to select ${tx.voucherType}.`, `${tx.shortcut} / Enter`, 'vchTypeBadge'),
        highlightTarget: 'vchTypeBadge',
        stepLabel: vchLabel,
        noteText,
      };
    }
    if (key === 'vchDate') {
      return {
        step: makeStep(`${tx.id}-date`, screenType, 'Confirm Voucher Date', `Press Enter to confirm "${tx.date}".`, 'Enter', 'vchDate'),
        highlightTarget: 'vchDate',
        stepLabel: vchLabel,
        noteText,
      };
    }
    const expLines = [
      ...(tx.debitLines ?? []).map((l) => ({ side: 'Dr' as const, ...l })),
      ...(tx.creditLines ?? []).map((l) => ({ side: 'Cr' as const, ...l })),
    ];
    const ledIdx = input.acctLines.findIndex((l) => key === `vchLedger-${l.id}`);
    if (ledIdx >= 0 && expLines[ledIdx]) {
      const exp = expLines[ledIdx];
      return {
        step: makeStep(`${tx.id}-led-${ledIdx}`, screenType, `Select ${exp.side} Ledger`, `Pick "${exp.ledger}" from the side list and press Enter.`, 'Enter', key!),
        highlightTarget: key!,
        stepLabel: vchLabel,
        noteText,
      };
    }
    const amtIdx = input.acctLines.findIndex((l) => key === `vchAmount-${l.id}`);
    if (amtIdx >= 0 && expLines[amtIdx]) {
      const exp = expLines[amtIdx];
      return {
        step: makeStep(`${tx.id}-amt-${amtIdx}`, screenType, `Enter ${exp.side} Amount`, `Type "${formatInr(exp.amount)}" and press Enter.`, 'Enter', key!),
        highlightTarget: key!,
        stepLabel: vchLabel,
        noteText,
      };
    }
    return {
      step: makeStep(`${tx.id}-accept`, screenType, 'Accept Voucher', 'Press Enter or Ctrl+A to save this voucher.', 'Enter / Ctrl+A', 'accept'),
      highlightTarget: 'accept',
      stepLabel: vchLabel,
      noteText,
    };
  }

  // Item Invoice Mode
  if (key === 'invTypeBadge') {
    return {
      step: makeStep(`${tx.id}-itype`, 'item-invoice-voucher', `Switch to ${tx.voucherType}`, `Press ${tx.shortcut} or Enter to select ${tx.voucherType}.`, `${tx.shortcut} / Enter`, 'invTypeBadge'),
      highlightTarget: 'invTypeBadge',
      stepLabel: vchLabel,
      noteText,
    };
  }
  if (key === 'invDate') {
    return {
      step: makeStep(`${tx.id}-idate`, 'item-invoice-voucher', 'Confirm Invoice Date', `Confirm "${tx.date}" and press Enter.`, 'Enter', 'invDate'),
      highlightTarget: 'invDate',
      stepLabel: vchLabel,
      noteText,
    };
  }
  if (key === 'invParty') {
    return {
      step: makeStep(`${tx.id}-party`, 'item-invoice-voucher', 'Select Party A/c Name', `Pick "${tx.partyLedger}" from the side list and press Enter.`, 'Enter', 'invParty'),
      highlightTarget: 'invParty',
      stepLabel: vchLabel,
      noteText,
    };
  }
  if (key === 'invAcct') {
    const isPurchaseSide = tx.voucherType === 'Purchase' || tx.voucherType === 'Debit Note';
    return {
      step: makeStep(`${tx.id}-acct`, 'item-invoice-voucher', `Select ${isPurchaseSide ? 'Purchase' : 'Sales'} Ledger`, `Pick "${tx.accountingLedger}" from the side list and press Enter.`, 'Enter', 'invAcct'),
      highlightTarget: 'invAcct',
      stepLabel: vchLabel,
      noteText,
    };
  }

  const items = tx.items ?? [];
  const match = key?.match(/^(invItem|invGodownBtn|invQty|invRate)-(\d+)$/);
  if (match) {
    const kind = match[1];
    const i = Number(match[2]);
    const exp = items[i];
    if (exp) {
      if (kind === 'invItem') {
        return {
          step: makeStep(`${tx.id}-item-${i}`, 'item-invoice-voucher', `Select Item ${i + 1}`, `Pick "${exp.itemName}" from the side list and press Enter.`, 'Enter', key!),
          highlightTarget: key!,
          stepLabel: vchLabel,
          noteText: exp.sourceNote ?? noteText,
        };
      }
      if (kind === 'invGodownBtn') {
        const desc = (exp.godownAllocations ?? [])
          .map((g) => `${g.godown}: ${g.quantity} ${exp.unit}`)
          .join(', ');
        return {
          step: makeStep(`${tx.id}-gd-${i}`, 'item-invoice-voucher', 'Allocate Godowns', `Press Enter to allocate ${desc}.`, 'Enter', key!),
          highlightTarget: key!,
          stepLabel: vchLabel,
          noteText: exp.sourceNote ?? noteText,
        };
      }
      if (kind === 'invQty') {
        return {
          step: makeStep(`${tx.id}-qty-${i}`, 'item-invoice-voucher', `Enter Quantity (${exp.itemName})`, `Type "${exp.quantity}" ${exp.unit} and press Enter.`, 'Enter', key!),
          highlightTarget: key!,
          stepLabel: vchLabel,
          noteText: exp.sourceNote ?? noteText,
        };
      }
      if (kind === 'invRate') {
        return {
          step: makeStep(`${tx.id}-rate-${i}`, 'item-invoice-voucher', `Enter Rate (${exp.itemName})`, `Type "${formatInr(exp.rate)}" per ${exp.unit} and press Enter.`, 'Enter', key!),
          highlightTarget: key!,
          stepLabel: vchLabel,
          noteText: exp.sourceNote ?? noteText,
        };
      }
    }
  }

  return {
    step: makeStep(`${tx.id}-accept`, 'item-invoice-voucher', 'Accept Item Invoice', 'Press Enter or Ctrl+A to save this invoice.', 'Enter / Ctrl+A', 'accept'),
    highlightTarget: 'accept',
    stepLabel: vchLabel,
    noteText,
  };
}
