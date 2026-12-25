import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { PoOrderDetailsDraft, PoPartyDetailsDraft } from '../../utils/orderVoucherEngine';
import { parseInrAmount } from '../../utils/assignmentsEngine';
import { TallyRightListPanel } from './TallyRightListPanel';

function safeAmt(raw: string): number {
  const n = parseInrAmount(raw);
  return Number.isFinite(n) ? n : 0;
}

function fmtMoney(val: number): string {
  return val.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function dlgInputCls(active: boolean): string {
  return `h-[18px] px-1 text-[10.5px] font-bold text-[#111827] outline-none border ${
    active
      ? 'bg-[#fdf2c6] border-[#2c649c]'
      : 'bg-transparent border-transparent hover:border-[#cbd5e1] focus:bg-[#fdf2c6] focus:border-[#2c649c]'
  }`;
}

export const DEFAULT_PO_ORDER_DETAILS: PoOrderDetailsDraft = {
  modeTermsOfPayment: '',
  otherReferences: '',
  termsOfDelivery: '',
  dispatchThrough: '',
  destination: '',
  carrierName: '',
  lrRrNo: '',
  lrRrDate: '',
  motorVehicleNo: '',
};

/* ============================================================================
 * Step 1 (Screenshot 1): Order Details & Receipt Details Dialog
 * ============================================================================ */
interface PoOrderReceiptDialogProps {
  mode?: 'purchase' | 'sale';
  value: PoOrderDetailsDraft;
  onChange: (next: PoOrderDetailsDraft) => void;
  onAccept: (finalValue: PoOrderDetailsDraft) => void;
  onCancel: () => void;
}

const ORDER_RECEIPT_FIELD_KEYS: Array<keyof PoOrderDetailsDraft> = [
  'modeTermsOfPayment',
  'otherReferences',
  'termsOfDelivery',
  'dispatchThrough',
  'destination',
  'carrierName',
  'lrRrNo',
  'lrRrDate',
  'motorVehicleNo',
];

export const TallyPoOrderReceiptDialog: React.FC<PoOrderReceiptDialogProps> = ({
  mode = 'purchase',
  value,
  onChange,
  onAccept,
  onCancel,
}) => {
  const [focusedKey, setFocusedKey] = useState<keyof PoOrderDetailsDraft>('modeTermsOfPayment');
  const inputRefs = useRef<Partial<Record<keyof PoOrderDetailsDraft, HTMLInputElement | null>>>({});
  const valueRef = useRef(value);
  valueRef.current = value;

  const focusField = (key: keyof PoOrderDetailsDraft) => {
    setFocusedKey(key);
    requestAnimationFrame(() => {
      inputRefs.current[key]?.focus();
    });
  };

  useEffect(() => {
    focusField('modeTermsOfPayment');
  }, []);

  // Capture-phase keyboard control so outer Lab Modal never double-handles Enter / Ctrl+A / Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        e.stopPropagation();
        onAccept(valueRef.current);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
        return;
      }
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        const idx = ORDER_RECEIPT_FIELD_KEYS.indexOf(focusedKey);
        if (idx >= 0 && idx + 1 < ORDER_RECEIPT_FIELD_KEYS.length) {
          focusField(ORDER_RECEIPT_FIELD_KEYS[idx + 1]);
        } else if (e.key === 'Enter') {
          onAccept(valueRef.current);
        }
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        const idx = ORDER_RECEIPT_FIELD_KEYS.indexOf(focusedKey);
        if (idx > 0) {
          focusField(ORDER_RECEIPT_FIELD_KEYS[idx - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [focusedKey, onAccept, onCancel]);

  const setField = (key: keyof PoOrderDetailsDraft, val: string) => {
    onChange({ ...value, [key]: val });
  };

  const renderRow = (label: string, key: keyof PoOrderDetailsDraft, widthCls = 'w-[196px]') => (
    <div className="flex items-center">
      <label
        htmlFor={`po-od-${key}`}
        className="w-[144px] shrink-0 text-[10.5px] text-[#111827] leading-[19px]"
      >
        {label}
      </label>
      <span className="mr-1.5 text-[#111827]">:</span>
      <input
        id={`po-od-${key}`}
        ref={(el) => {
          inputRefs.current[key] = el;
        }}
        type="text"
        value={value[key]}
        onFocus={() => setFocusedKey(key)}
        onChange={(e) => setField(key, e.target.value)}
        className={`${widthCls} ${dlgInputCls(focusedKey === key)}`}
      />
    </div>
  );

  return (
    <div
      className="absolute inset-0 z-30 bg-[#64748b]/45 flex items-start justify-center pt-[42px] tally-stage-font select-none"
      role="dialog"
      aria-label="Order Details and Receipt Details"
    >
      <div className="w-[412px] bg-white border border-[#475569] shadow-xl px-4 py-3 text-[10.5px] text-[#111827]">
        {/* Order Details Section */}
        <div className="text-center font-bold underline text-[11px] mb-2">Order Details</div>
        <div className="space-y-[2px]">
          {renderRow('Mode/Terms of Payment', 'modeTermsOfPayment')}
          {renderRow('Other References', 'otherReferences')}
          {renderRow('Terms of Delivery', 'termsOfDelivery')}
        </div>

        {/* Hairline Separator */}
        <div className="my-5 border-t border-[#d1d5db]" />

        {/* Receipt Details (PO) / Dispatch Details (SO) Section */}
        <div className="text-center font-bold underline text-[11px] mb-2">
          {mode === 'sale' ? 'Dispatch Details' : 'Receipt Details'}
        </div>
        <div className="space-y-[2px]">
          {renderRow('Dispatch through', 'dispatchThrough')}
          {renderRow('Destination', 'destination')}
          {renderRow('Carrier Name/Agent', 'carrierName')}

          <div className="flex items-center">
            <label
              htmlFor="po-od-lrRrNo"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827] leading-[19px]"
            >
              Bill of Lading/LR-RR No.
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="po-od-lrRrNo"
              ref={(el) => {
                inputRefs.current.lrRrNo = el;
              }}
              type="text"
              value={value.lrRrNo}
              onFocus={() => setFocusedKey('lrRrNo')}
              onChange={(e) => setField('lrRrNo', e.target.value)}
              className={`w-[88px] ${dlgInputCls(focusedKey === 'lrRrNo')}`}
            />
            <label htmlFor="po-od-lrRrDate" className="ml-2 mr-1 text-[10.5px] text-[#111827]">
              Date:
            </label>
            <input
              id="po-od-lrRrDate"
              ref={(el) => {
                inputRefs.current.lrRrDate = el;
              }}
              type="text"
              value={value.lrRrDate}
              onFocus={() => setFocusedKey('lrRrDate')}
              onChange={(e) => setField('lrRrDate', e.target.value)}
              className={`w-[72px] tabular-nums ${dlgInputCls(focusedKey === 'lrRrDate')}`}
            />
          </div>

          {renderRow('Motor Vehicle No.', 'motorVehicleNo')}
        </div>

        <div className="mt-4 pt-1.5 border-t border-[#e2e8f0] flex items-center justify-between text-[9.5px] text-[#475569]">
          <span>Esc: Back · Enter: Next</span>
          <button
            type="button"
            onClick={() => onAccept(valueRef.current)}
            className="text-[#1d5b91] font-semibold hover:underline cursor-pointer"
          >
            Ctrl+A: Accept
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * Step 2 (Screenshot 2): Party Details Dialog + Right List of Ledger Accounts
 * ============================================================================ */
interface PoPartyDetailsDialogProps {
  mode?: 'purchase' | 'sale';
  value: PoPartyDetailsDraft;
  partyOptions: string[];
  onChange: (next: PoPartyDetailsDraft) => void;
  onAccept: (finalValue: PoPartyDetailsDraft) => void;
  onBack: () => void;
}

const PARTY_FIELD_KEYS: Array<keyof PoPartyDetailsDraft> = [
  'supplierName',
  'mailingName',
  'address',
  'state',
  'country',
  'gstRegType',
  'gstin',
  'placeOfSupply',
];

export const TallyPoPartyDetailsDialog: React.FC<PoPartyDetailsDialogProps> = ({
  mode = 'purchase',
  value,
  partyOptions,
  onChange,
  onAccept,
  onBack,
}) => {
  const [focusedKey, setFocusedKey] = useState<keyof PoPartyDetailsDraft>('supplierName');
  const [listOpen, setListOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(() => {
    const idx = partyOptions.indexOf(value.supplierName);
    return idx >= 0 ? idx : 0;
  });

  const inputRefs = useRef<
    Partial<Record<keyof PoPartyDetailsDraft, HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement | null>>
  >({});
  const valueRef = useRef(value);
  valueRef.current = value;

  const filteredParties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q ? partyOptions.filter((p) => p.toLowerCase().includes(q)) : partyOptions;
  }, [partyOptions, searchQuery]);

  const focusField = (key: keyof PoPartyDetailsDraft) => {
    setFocusedKey(key);
    if (key === 'supplierName') {
      setListOpen(true);
      setSearchQuery('');
      const idx = partyOptions.indexOf(valueRef.current.supplierName);
      setHighlightedIndex(idx >= 0 ? idx : 0);
    } else {
      setListOpen(false);
    }
    requestAnimationFrame(() => {
      inputRefs.current[key]?.focus();
    });
  };

  const pickSupplier = (name: string) => {
    const next: PoPartyDetailsDraft = {
      ...valueRef.current,
      supplierName: name,
      mailingName: name,
    };
    onChange(next);
    valueRef.current = next;
    setListOpen(false);
    setSearchQuery('');
    focusField('mailingName');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        e.stopPropagation();
        setListOpen(false);
        onAccept(valueRef.current);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Right-side List of Ledger Accounts keyboard navigation
      if (listOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) =>
            filteredParties.length > 0 ? Math.min(prev + 1, filteredParties.length - 1) : 0,
          );
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) => Math.max(prev - 1, 0));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const chosen = filteredParties[highlightedIndex] ?? filteredParties[0];
          if (chosen) {
            pickSupplier(chosen);
          } else {
            setListOpen(false);
            focusField('mailingName');
          }
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setListOpen(false);
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev.slice(0, -1));
          setHighlightedIndex(0);
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev + e.key);
          setHighlightedIndex(0);
          return;
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onBack();
        return;
      }

      if (e.key === 'Enter') {
        // Allow Shift+Enter newline inside Address textarea
        if (focusedKey === 'address' && e.shiftKey) return;
        e.preventDefault();
        e.stopPropagation();
        if (focusedKey === 'supplierName') {
          setListOpen(true);
          return;
        }
        const idx = PARTY_FIELD_KEYS.indexOf(focusedKey);
        if (idx >= 0 && idx + 1 < PARTY_FIELD_KEYS.length) {
          focusField(PARTY_FIELD_KEYS[idx + 1]);
        } else {
          onAccept(valueRef.current);
        }
        return;
      }

      if (e.key === 'ArrowDown' && focusedKey !== 'address') {
        e.preventDefault();
        e.stopPropagation();
        const idx = PARTY_FIELD_KEYS.indexOf(focusedKey);
        if (idx >= 0 && idx + 1 < PARTY_FIELD_KEYS.length) {
          focusField(PARTY_FIELD_KEYS[idx + 1]);
        }
        return;
      }
      if (e.key === 'ArrowUp' && focusedKey !== 'address') {
        e.preventDefault();
        e.stopPropagation();
        const idx = PARTY_FIELD_KEYS.indexOf(focusedKey);
        if (idx > 0) {
          focusField(PARTY_FIELD_KEYS[idx - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const setField = (key: keyof PoPartyDetailsDraft, val: string) => {
    const next: PoPartyDetailsDraft = { ...value, [key]: val };
    if (key === 'state' && (!value.placeOfSupply || value.placeOfSupply === value.state)) {
      next.placeOfSupply = val;
    }
    onChange(next);
  };

  return (
    <div
      className="absolute inset-0 z-30 bg-[#64748b]/45 flex items-start justify-center pt-[26px] pr-[180px] tally-stage-font select-none"
      role="dialog"
      aria-label="Party Details"
    >
      <div className="w-[412px] bg-white border border-[#475569] shadow-xl px-4 py-3 text-[10.5px] text-[#111827]">
        <div className="text-center font-bold underline text-[11px] mb-2.5">Party Details</div>

        <div className="space-y-[2px]">
          {/* Supplier (Bill from) on PO / Buyer (Bill to) on SO */}
          <div className="flex items-center">
            <label
              htmlFor="po-pd-supplier"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827]"
            >
              {mode === 'sale' ? 'Buyer (Bill to)' : 'Supplier (Bill from)'}
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <button
              id="po-pd-supplier"
              ref={(el) => {
                inputRefs.current.supplierName = el;
              }}
              type="button"
              role="combobox"
              aria-expanded={listOpen}
              aria-haspopup="listbox"
              onClick={() => {
                setFocusedKey('supplierName');
                setListOpen(true);
                setSearchQuery('');
              }}
              className={`w-[228px] text-left truncate cursor-pointer ${dlgInputCls(
                focusedKey === 'supplierName' || listOpen,
              )}`}
            >
              {value.supplierName || ''}
            </button>
          </div>

          <div className="flex items-center">
            <label
              htmlFor="po-pd-mailing"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827]"
            >
              Mailing Name
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="po-pd-mailing"
              ref={(el) => {
                inputRefs.current.mailingName = el;
              }}
              type="text"
              value={value.mailingName}
              onFocus={() => {
                setFocusedKey('mailingName');
                setListOpen(false);
              }}
              onChange={(e) => setField('mailingName', e.target.value)}
              className={`w-[228px] ${dlgInputCls(focusedKey === 'mailingName')}`}
            />
          </div>

          <div className="flex items-start pt-[1px]">
            <label
              htmlFor="po-pd-address"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827] leading-[18px]"
            >
              Address
            </label>
            <span className="mr-1.5 text-[#111827] leading-[18px]">:</span>
            <textarea
              id="po-pd-address"
              ref={(el) => {
                inputRefs.current.address = el;
              }}
              rows={3}
              value={value.address}
              onFocus={() => {
                setFocusedKey('address');
                setListOpen(false);
              }}
              onChange={(e) => setField('address', e.target.value)}
              className={`w-[228px] h-[56px] px-1 py-0.5 text-[10.5px] font-medium text-[#111827] outline-none border resize-none leading-[15px] ${
                focusedKey === 'address'
                  ? 'bg-[#fdf2c6] border-[#2c649c]'
                  : 'bg-transparent border-transparent hover:border-[#cbd5e1] focus:bg-[#fdf2c6] focus:border-[#2c649c]'
              }`}
            />
          </div>

          <div className="h-3" />

          <div className="flex items-center">
            <label
              htmlFor="po-pd-state"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827]"
            >
              State
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="po-pd-state"
              ref={(el) => {
                inputRefs.current.state = el;
              }}
              type="text"
              value={value.state}
              onFocus={() => setFocusedKey('state')}
              onChange={(e) => setField('state', e.target.value)}
              className={`w-[228px] ${dlgInputCls(focusedKey === 'state')}`}
            />
          </div>

          <div className="flex items-center">
            <label
              htmlFor="po-pd-country"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827]"
            >
              Country
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="po-pd-country"
              ref={(el) => {
                inputRefs.current.country = el;
              }}
              type="text"
              value={value.country}
              onFocus={() => setFocusedKey('country')}
              onChange={(e) => setField('country', e.target.value)}
              className={`w-[228px] ${dlgInputCls(focusedKey === 'country')}`}
            />
          </div>

          <div className="flex items-center">
            <label
              htmlFor="po-pd-gstreg"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827]"
            >
              GST Registration type
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="po-pd-gstreg"
              ref={(el) => {
                inputRefs.current.gstRegType = el;
              }}
              type="text"
              value={value.gstRegType}
              onFocus={() => setFocusedKey('gstRegType')}
              onChange={(e) => setField('gstRegType', e.target.value)}
              className={`w-[228px] ${dlgInputCls(focusedKey === 'gstRegType')}`}
            />
          </div>

          <div className="flex items-center">
            <label
              htmlFor="po-pd-gstin"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827]"
            >
              GSTIN/UIN
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="po-pd-gstin"
              ref={(el) => {
                inputRefs.current.gstin = el;
              }}
              type="text"
              value={value.gstin}
              onFocus={() => setFocusedKey('gstin')}
              onChange={(e) => setField('gstin', e.target.value)}
              className={`w-[228px] uppercase ${dlgInputCls(focusedKey === 'gstin')}`}
            />
          </div>

          <div className="my-1.5 border-t border-[#d1d5db]" />

          <div className="flex items-center">
            <label
              htmlFor="po-pd-pos"
              className="w-[144px] shrink-0 text-[10.5px] text-[#111827]"
            >
              Place of Supply
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="po-pd-pos"
              ref={(el) => {
                inputRefs.current.placeOfSupply = el;
              }}
              type="text"
              value={value.placeOfSupply}
              onFocus={() => setFocusedKey('placeOfSupply')}
              onChange={(e) => setField('placeOfSupply', e.target.value)}
              className={`w-[228px] ${dlgInputCls(focusedKey === 'placeOfSupply')}`}
            />
          </div>
        </div>

        <div className="mt-3 pt-1.5 border-t border-[#e2e8f0] flex items-center justify-between text-[9.5px] text-[#475569]">
          <span>Esc: Order Details · Enter: Next</span>
          <button
            type="button"
            onClick={() => {
              setListOpen(false);
              onAccept(valueRef.current);
            }}
            className="text-[#1d5b91] font-semibold hover:underline cursor-pointer"
          >
            Ctrl+A: Accept
          </button>
        </div>
      </div>

      {/* Right-side blue-header List of Ledger Accounts matching Screenshot 2 */}
      {listOpen && (
        <TallyRightListPanel
          title="List of Ledger Accounts"
          options={filteredParties}
          utilityLinks={['Create', 'New Party']}
          highlightedIndex={highlightedIndex}
          selectedValue={value.supplierName}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setHighlightedIndex(0);
          }}
          onHighlightIndexChange={setHighlightedIndex}
          onSelect={pickSupplier}
          onClose={() => setListOpen(false)}
        />
      )}
    </div>
  );
};

/* ============================================================================
 * Step 6 & 7 (Screenshots 6 & 7): Stock Item Allocations Modal for PO
 * ============================================================================ */
export interface PoItemAllocationResult {
  godown: string;
  dueDate: string;
  quantity: string;
  rate: string;
  discPct: string;
  amount: string;
}

interface PoItemAllocationsDialogProps {
  itemName: string;
  voucherDate: string;
  initial: PoItemAllocationResult;
  godownOptions: string[];
  godownBalances: Record<string, number>;
  unitLabel?: string;
  onAccept: (result: PoItemAllocationResult) => void;
  onCancel: () => void;
}

type AllocField = 'dueOn' | 'location' | 'qty' | 'rate' | 'disc' | 'nextDueOn';

export const TallyPoItemAllocationsDialog: React.FC<PoItemAllocationsDialogProps> = ({
  itemName,
  voucherDate,
  initial,
  godownOptions,
  godownBalances,
  unitLabel = 'Nos',
  onAccept,
  onCancel,
}) => {
  const [dueDate, setDueDate] = useState(initial.dueDate || voucherDate);
  const [godown, setGodown] = useState(initial.godown || '');
  const [quantity, setQuantity] = useState(initial.quantity || '');
  const [rate, setRate] = useState(initial.rate || '');
  const [discPct, setDiscPct] = useState(initial.discPct || '');
  const [nextDueOn, setNextDueOn] = useState('');

  // If already filled (re-editing), start on qty; otherwise start directly on Location list (Screenshot 6)
  const [committed, setCommitted] = useState<boolean>(
    Boolean(initial.godown && Number(initial.quantity) > 0 && safeAmt(initial.rate) > 0),
  );
  const [activeField, setActiveField] = useState<AllocField>(
    Boolean(initial.godown && Number(initial.quantity) > 0 && safeAmt(initial.rate) > 0)
      ? 'nextDueOn'
      : 'location',
  );
  const [listOpen, setListOpen] = useState<boolean>(
    !Boolean(initial.godown && Number(initial.quantity) > 0 && safeAmt(initial.rate) > 0),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const dueRef = useRef<HTMLInputElement | null>(null);
  const locRef = useRef<HTMLButtonElement | null>(null);
  const qtyRef = useRef<HTMLInputElement | null>(null);
  const rateRef = useRef<HTMLInputElement | null>(null);
  const discRef = useRef<HTMLInputElement | null>(null);
  const nextDueRef = useRef<HTMLInputElement | null>(null);

  const locationOptions = useMemo(() => ['Any', ...godownOptions], [godownOptions]);
  const locationRightLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const gd of godownOptions) {
      map[gd] = `${godownBalances[gd] ?? 0} ${unitLabel}`;
    }
    return map;
  }, [godownOptions, godownBalances, unitLabel]);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q ? locationOptions.filter((opt) => opt.toLowerCase().includes(q)) : locationOptions;
  }, [locationOptions, searchQuery]);

  const qtyNum = Number(quantity) || 0;
  const rateNum = safeAmt(rate);
  const discNum = Number(discPct) || 0;
  const rowAmount = qtyNum * rateNum * (1 - discNum / 100);

  const buildResult = (): PoItemAllocationResult => ({
    godown: godown || godownOptions[0] || '',
    dueDate: dueDate || voucherDate,
    quantity,
    rate,
    discPct,
    amount: rowAmount > 0 ? String(Number(rowAmount.toFixed(2))) : '',
  });

  const focusField = (field: AllocField) => {
    setActiveField(field);
    setListOpen(field === 'location');
    if (field === 'location') {
      setSearchQuery('');
      const idx = godown ? locationOptions.indexOf(godown) : 0;
      setHighlightedIndex(idx >= 0 ? idx : 0);
    }
    requestAnimationFrame(() => {
      if (field === 'dueOn') dueRef.current?.focus();
      else if (field === 'location') locRef.current?.focus();
      else if (field === 'qty') qtyRef.current?.focus();
      else if (field === 'rate') rateRef.current?.focus();
      else if (field === 'disc') discRef.current?.focus();
      else if (field === 'nextDueOn') nextDueRef.current?.focus();
    });
  };

  useEffect(() => {
    if (activeField === 'nextDueOn') {
      requestAnimationFrame(() => nextDueRef.current?.focus());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickLocation = (val: string) => {
    const resolved = val === 'Any' ? godownOptions[0] || 'Any' : val;
    setGodown(resolved);
    setListOpen(false);
    setSearchQuery('');
    focusField('qty');
  };

  // Capture-phase keyboard handler matching Screenshots 6 & 7 identically
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        e.stopPropagation();
        setListOpen(false);
        onAccept(buildResult());
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (listOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) =>
            filteredLocations.length > 0 ? Math.min(prev + 1, filteredLocations.length - 1) : 0,
          );
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) => Math.max(prev - 1, 0));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const chosen = filteredLocations[highlightedIndex] ?? filteredLocations[0];
          if (chosen) pickLocation(chosen);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setListOpen(false);
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev.slice(0, -1));
          setHighlightedIndex(0);
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev + e.key);
          setHighlightedIndex(0);
          return;
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (activeField === 'dueOn') {
          focusField('location');
        } else if (activeField === 'location') {
          setListOpen(true);
        } else if (activeField === 'qty') {
          focusField('rate');
        } else if (activeField === 'rate') {
          focusField('disc');
        } else if (activeField === 'disc') {
          if (qtyNum > 0 && rateNum > 0) {
            setCommitted(true);
            focusField('nextDueOn');
          } else {
            focusField(qtyNum <= 0 ? 'qty' : 'rate');
          }
        } else if (activeField === 'nextDueOn') {
          // Pressing Enter on blank Due on row saves & closes Item Allocations (Screenshot 7 → 8)
          if (!nextDueOn.trim()) {
            onAccept(buildResult());
          } else {
            setDueDate(nextDueOn.trim());
            setCommitted(false);
            setNextDueOn('');
            focusField('location');
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const gridCols = 'grid-cols-[minmax(0,1.25fr)_72px_72px_36px_44px_86px]';

  return (
    <div
      className="absolute inset-0 z-30 bg-[#64748b]/45 flex items-start justify-center pt-[18px] pr-[180px] tally-stage-font select-none"
      role="dialog"
      aria-label={`Item Allocations for ${itemName}`}
    >
      <div className="w-[462px] h-[390px] bg-white border border-[#475569] shadow-xl flex flex-col justify-between text-[10.5px] text-[#111827]">
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Header matching Screenshots 6 & 7 */}
          <div className="px-3 py-1.5 text-center border-b border-[#94a3b8] text-[11px] shrink-0">
            <span>Item Allocations for : </span>
            <span className="font-bold">{itemName}</span>
          </div>

          {/* Column Headers */}
          <div
            className={`grid ${gridCols} gap-1 items-center px-2.5 py-[3px] border-b border-[#94a3b8] text-[10px] text-[#111827] shrink-0`}
          >
            <span>Location</span>
            <span className="text-right pr-1">Quantity</span>
            <span className="text-right pr-1">Rate</span>
            <span className="pl-0.5">per</span>
            <span className="text-right pr-0.5">Disc %</span>
            <span className="text-right">Amount</span>
          </div>

          <div className="flex-1 px-2.5 py-2 space-y-1.5 overflow-y-auto">
            {/* Due on italic line */}
            <div className="flex items-center gap-2 text-[10px] italic">
              <span className="w-[48px] text-right text-[#334155]">Due on</span>
              <input
                ref={dueRef}
                type="text"
                aria-label="Due on date"
                value={dueDate}
                onFocus={() => {
                  setActiveField('dueOn');
                  setListOpen(false);
                }}
                onChange={(e) => setDueDate(e.target.value)}
                className={`w-[86px] not-italic tabular-nums ${dlgInputCls(activeField === 'dueOn')}`}
              />
            </div>

            {/* Active / Filled Allocation Row */}
            <div className={`grid ${gridCols} gap-1 items-center`}>
              <button
                ref={locRef}
                type="button"
                role="combobox"
                aria-expanded={listOpen}
                aria-haspopup="listbox"
                aria-label="Allocation location"
                onClick={() => {
                  setCommitted(false);
                  focusField('location');
                }}
                className={`w-full text-left truncate cursor-pointer ${dlgInputCls(
                  activeField === 'location' || listOpen,
                )}`}
              >
                {godown ? godown : <span className="font-normal">♦ Any</span>}
              </button>

              <div className="flex items-center justify-end gap-0.5">
                <input
                  ref={qtyRef}
                  type="text"
                  aria-label="Allocation quantity"
                  placeholder={committed ? '' : ''}
                  value={quantity}
                  onFocus={() => {
                    setActiveField('qty');
                    setListOpen(false);
                  }}
                  onChange={(e) => setQuantity(e.target.value)}
                  className={`w-[44px] text-right tabular-nums ${dlgInputCls(activeField === 'qty')}`}
                />
                {(quantity || committed) && (
                  <span className="text-[9.5px] font-bold text-[#111827]">{unitLabel}</span>
                )}
              </div>

              <input
                ref={rateRef}
                type="text"
                aria-label="Allocation rate"
                value={rate}
                onFocus={() => {
                  setActiveField('rate');
                  setListOpen(false);
                }}
                onChange={(e) => setRate(e.target.value)}
                className={`w-full text-right tabular-nums ${dlgInputCls(activeField === 'rate')}`}
              />

              <span className="text-[10px] pl-0.5 font-medium text-[#111827]">
                {rate || committed ? unitLabel : ''}
              </span>

              <input
                ref={discRef}
                type="text"
                aria-label="Allocation discount percent"
                value={discPct}
                onFocus={() => {
                  setActiveField('disc');
                  setListOpen(false);
                }}
                onChange={(e) => setDiscPct(e.target.value)}
                className={`w-full text-right tabular-nums font-normal ${dlgInputCls(
                  activeField === 'disc',
                )}`}
              />

              <span className="text-right font-bold tabular-nums">
                {rowAmount > 0 ? fmtMoney(rowAmount) : ''}
              </span>
            </div>

            {/* Next blank Due on row matching Screenshot 7 */}
            {committed && (
              <div className="flex items-center gap-2 text-[10px] italic pt-1">
                <span className="w-[48px] text-right text-[#334155]">Due on</span>
                <input
                  ref={nextDueRef}
                  type="text"
                  aria-label="Next due on date"
                  value={nextDueOn}
                  onFocus={() => {
                    setActiveField('nextDueOn');
                    setListOpen(false);
                  }}
                  onChange={(e) => setNextDueOn(e.target.value)}
                  className={`w-[86px] not-italic tabular-nums ${dlgInputCls(
                    activeField === 'nextDueOn',
                  )}`}
                />
              </div>
            )}
          </div>
        </div>

        {/* Bottom double-underlined total row matching Screenshot 7 */}
        <div className="px-2.5 pb-2 pt-1 shrink-0">
          <div className="ml-[120px] border-t border-[#94a3b8] border-b-[3px] border-double border-b-[#64748b] py-[2px] px-1 flex items-center justify-between text-[10.5px] font-bold tabular-nums">
            <span>{qtyNum > 0 ? `${qtyNum} ${unitLabel}` : ''}</span>
            <span>{rowAmount > 0 ? fmtMoney(rowAmount) : ''}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-[#475569]">
            <span>Esc: Cancel · Enter: {committed ? 'Done' : 'Next'}</span>
            <button
              type="button"
              onClick={() => onAccept(buildResult())}
              className="text-[#1d5b91] font-semibold hover:underline cursor-pointer"
            >
              Ctrl+A: Accept
            </button>
          </div>
        </div>
      </div>

      {/* Right-side blue-header List of Locations matching Screenshot 6 */}
      {listOpen && (
        <TallyRightListPanel
          title="List of Locations"
          options={filteredLocations}
          optionRightLabels={locationRightLabels}
          utilityLinks={['Create']}
          highlightedIndex={highlightedIndex}
          selectedValue={godown || 'Any'}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setHighlightedIndex(0);
          }}
          onHighlightIndexChange={setHighlightedIndex}
          onSelect={pickLocation}
          onClose={() => setListOpen(false)}
        />
      )}
    </div>
  );
};

/* ============================================================================
 * Delivery Note & Receipt Note: Order Details + Dispatch/Receipt Details
 * with floating List of Orders picker (exact match to Screenshots 1 & 2)
 * ============================================================================ */
export interface OrderLookupRecord {
  orderNo: string;
  orderDate: string;
  voucherType: 'Purchase Order' | 'Sales Order';
  partyLedger: string;
  accountingLedger: string;
  referenceNo?: string;
  narration?: string;
  items: Array<{
    itemName: string;
    godown: string;
    quantity: number;
    rate: number;
    discPct?: string;
    dueDate?: string;
  }>;
}

export interface NoteOrderDetailsDraft extends PoOrderDetailsDraft {
  dispatchDocNo?: string;
}

interface NoteOrderDetailsDialogProps {
  mode: 'delivery' | 'receipt';
  availableOrders: OrderLookupRecord[];
  selectedOrderNo: string;
  selectedOrderDate: string;
  value: NoteOrderDetailsDraft;
  onSelectOrder: (order: OrderLookupRecord | null, customOrderNo?: string) => void;
  onChange: (next: NoteOrderDetailsDraft) => void;
  onAccept: (
    orderNo: string,
    orderDate: string,
    finalDetails: NoteOrderDetailsDraft,
  ) => void;
  onCancel: () => void;
}

type NoteOrderField =
  | 'orderNo'
  | 'orderDate'
  | 'modeTermsOfPayment'
  | 'otherReferences'
  | 'termsOfDelivery'
  | 'dispatchDocNo'
  | 'dispatchThrough'
  | 'destination'
  | 'carrierName'
  | 'lrRrNo'
  | 'lrRrDate'
  | 'motorVehicleNo';

const NOTE_ORDER_FIELDS: NoteOrderField[] = [
  'orderNo',
  'orderDate',
  'modeTermsOfPayment',
  'otherReferences',
  'termsOfDelivery',
  'dispatchDocNo',
  'dispatchThrough',
  'destination',
  'carrierName',
  'lrRrNo',
  'lrRrDate',
  'motorVehicleNo',
];

export const TallyNoteOrderDetailsDialog: React.FC<NoteOrderDetailsDialogProps> = ({
  mode,
  availableOrders,
  selectedOrderNo,
  selectedOrderDate,
  value,
  onSelectOrder,
  onChange,
  onAccept,
  onCancel,
}) => {
  const [focusedField, setFocusedField] = useState<NoteOrderField>('orderNo');
  const [listOpen, setListOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(() => {
    // Highlight first matching order if available, otherwise Not Applicable
    return availableOrders.length > 0 ? 1 : 0;
  });

  const inputRefs = useRef<Partial<Record<NoteOrderField, HTMLInputElement | HTMLButtonElement | null>>>({});
  const stateRef = useRef({ selectedOrderNo, selectedOrderDate, value });
  stateRef.current = { selectedOrderNo, selectedOrderDate, value };

  const optionLabels = useMemo(
    () => ['Not Applicable', ...availableOrders.map((o) => o.orderNo)],
    [availableOrders],
  );

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q ? optionLabels.filter((opt) => opt.toLowerCase().includes(q)) : optionLabels;
  }, [optionLabels, searchQuery]);

  const focusField = (field: NoteOrderField) => {
    setFocusedField(field);
    setListOpen(field === 'orderNo');
    if (field === 'orderNo') {
      setSearchQuery('');
      const idx = selectedOrderNo ? optionLabels.indexOf(selectedOrderNo) : 0;
      setHighlightedIndex(idx >= 0 ? idx : 0);
    }
    requestAnimationFrame(() => {
      inputRefs.current[field]?.focus();
    });
  };

  const handlePickOrder = (label: string) => {
    setListOpen(false);
    setSearchQuery('');
    if (label === 'Not Applicable') {
      onSelectOrder(null, '');
      focusField('modeTermsOfPayment');
      return;
    }
    const found = availableOrders.find((o) => o.orderNo === label) ?? null;
    onSelectOrder(found, label);
    // Exact match to Screenshot 2: after picking Order No., jump directly to Date:
    focusField('orderDate');
  };

  // Capture-phase keyboard control so outer Lab Modal never double-handles keys
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        e.stopPropagation();
        setListOpen(false);
        onAccept(
          stateRef.current.selectedOrderNo,
          stateRef.current.selectedOrderDate,
          stateRef.current.value,
        );
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (listOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) =>
            filteredOptions.length > 0 ? Math.min(prev + 1, filteredOptions.length - 1) : 0,
          );
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) => Math.max(prev - 1, 0));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const chosen = filteredOptions[highlightedIndex] ?? filteredOptions[0];
          if (chosen !== undefined) handlePickOrder(chosen);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setListOpen(false);
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev.slice(0, -1));
          setHighlightedIndex(0);
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev + e.key);
          setHighlightedIndex(0);
          return;
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
        return;
      }

      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        if (focusedField === 'orderNo') {
          setListOpen(true);
          return;
        }
        const idx = NOTE_ORDER_FIELDS.indexOf(focusedField);
        if (idx >= 0 && idx + 1 < NOTE_ORDER_FIELDS.length) {
          const nextField = NOTE_ORDER_FIELDS[idx + 1];
          focusField(nextField === 'orderDate' && !selectedOrderNo ? 'modeTermsOfPayment' : nextField);
        } else if (e.key === 'Enter') {
          onAccept(
            stateRef.current.selectedOrderNo,
            stateRef.current.selectedOrderDate,
            stateRef.current.value,
          );
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        const idx = NOTE_ORDER_FIELDS.indexOf(focusedField);
        if (idx > 0) {
          const prevField = NOTE_ORDER_FIELDS[idx - 1];
          focusField(prevField === 'orderDate' && !selectedOrderNo ? 'orderNo' : prevField);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const setField = (key: keyof NoteOrderDetailsDraft, val: string) => {
    onChange({ ...value, [key]: val });
  };

  const renderDispatchRow = (
    label: string,
    key: Exclude<NoteOrderField, 'orderNo' | 'orderDate' | 'modeTermsOfPayment' | 'otherReferences' | 'termsOfDelivery'>,
    widthCls = 'w-[220px]',
  ) => (
    <div className="flex items-center">
      <label
        htmlFor={`note-od-${key}`}
        className="w-[140px] shrink-0 text-[10.5px] text-[#111827] leading-[19px]"
      >
        {label}
      </label>
      <span className="mr-1.5 text-[#111827]">:</span>
      <input
        id={`note-od-${key}`}
        ref={(el) => {
          inputRefs.current[key] = el;
        }}
        type="text"
        value={value[key] ?? ''}
        onFocus={() => {
          setFocusedField(key);
          setListOpen(false);
        }}
        onChange={(e) => setField(key, e.target.value)}
        className={`${widthCls} ${dlgInputCls(focusedField === key)}`}
      />
    </div>
  );

  return (
    <div
      className="absolute inset-0 z-30 bg-[#64748b]/45 flex items-start justify-center pt-[28px] tally-stage-font select-none"
      role="dialog"
      aria-label="Order Details and Dispatch Details"
    >
      <div className="relative w-[508px] bg-white border border-[#475569] shadow-xl px-4 py-3 text-[10.5px] text-[#111827]">
        {/* Top heading: Order Details */}
        <div className="text-center font-bold underline text-[11px] mb-2">Order Details</div>

        {/* Two-column top layout matching Screenshots 1 & 2 */}
        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-x-4 items-start min-h-[112px]">
          {/* Left column: Order No(s) + selected Order No & Date */}
          <div className="relative space-y-1">
            <div className="flex items-center">
              <label
                htmlFor="note-od-orderNo"
                className="w-[82px] shrink-0 text-[10.5px] text-[#111827]"
              >
                Order No(s)
              </label>
              <span className="mr-1">:</span>
              {!selectedOrderNo && (
                <button
                  id="note-od-orderNo"
                  ref={(el) => {
                    inputRefs.current.orderNo = el;
                  }}
                  type="button"
                  role="combobox"
                  aria-expanded={listOpen}
                  aria-haspopup="listbox"
                  onClick={() => focusField('orderNo')}
                  className={`flex-1 min-w-0 text-left truncate cursor-pointer ${dlgInputCls(
                    focusedField === 'orderNo' || listOpen,
                  )}`}
                >
                  <span className="font-bold">♦ Not Applicable</span>
                </button>
              )}
            </div>

            {selectedOrderNo && (
              <div className="flex items-center justify-between gap-2 pl-0.5 pt-0.5">
                <button
                  id="note-od-orderNo"
                  ref={(el) => {
                    inputRefs.current.orderNo = el;
                  }}
                  type="button"
                  role="combobox"
                  aria-expanded={listOpen}
                  aria-haspopup="listbox"
                  onClick={() => focusField('orderNo')}
                  className={`font-bold text-left truncate cursor-pointer ${dlgInputCls(
                    focusedField === 'orderNo' || listOpen,
                  )}`}
                >
                  {selectedOrderNo}
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <label htmlFor="note-od-orderDate" className="text-[10px] text-[#111827]">
                    Date:
                  </label>
                  <input
                    id="note-od-orderDate"
                    ref={(el) => {
                      inputRefs.current.orderDate = el;
                    }}
                    type="text"
                    value={selectedOrderDate}
                    onFocus={() => {
                      setFocusedField('orderDate');
                      setListOpen(false);
                    }}
                    onChange={(e) => {
                      const found =
                        availableOrders.find((o) => o.orderNo === selectedOrderNo) ?? null;
                      if (found) {
                        onSelectOrder({ ...found, orderDate: e.target.value }, selectedOrderNo);
                      }
                    }}
                    className={`w-[76px] tabular-nums ${dlgInputCls(focusedField === 'orderDate')}`}
                  />
                </div>
              </div>
            )}

            {/* Floating blue-header List of Orders matching Screenshot 1 */}
            {listOpen && (
              <div
                role="listbox"
                aria-label="List of Orders"
                className="absolute left-[104px] top-[-22px] z-40 w-[198px] bg-[#e6f2fa] border border-[#4f7ba5] shadow-lg text-[10.5px] flex flex-col"
              >
                <div className="bg-[#2c649c] text-white px-2.5 py-[3px] font-semibold text-[11px]">
                  List of Orders
                </div>
                <div className="px-2 py-0.5 flex flex-col items-end text-[9.5px] border-b border-[#9fbcd6]">
                  <span className="text-[#111827] font-medium">New Number</span>
                </div>
                {searchQuery && (
                  <div className="px-2 py-0.5 bg-white border-b border-[#bfd6e8] text-[9.5px] text-[#334155]">
                    Filter: <span className="font-bold">{searchQuery}</span>
                  </div>
                )}
                <div className="max-h-[180px] overflow-y-auto py-0.5">
                  {filteredOptions.map((opt, idx) => {
                    const active = idx === highlightedIndex;
                    const matched = availableOrders.find((o) => o.orderNo === opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => handlePickOrder(opt)}
                        className={`w-full px-2 py-[2px] flex items-center justify-between text-left cursor-pointer ${
                          active
                            ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                            : 'text-[#111827] hover:bg-[#cde3f5]'
                        }`}
                      >
                        <span className="truncate">
                          {opt === 'Not Applicable' ? '♦ Not Applicable' : opt}
                        </span>
                        {matched && (
                          <span className="italic text-[9px] text-[#334155] ml-1 shrink-0 tabular-nums">
                            {matched.orderDate}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right column: Mode/Terms of Payment, Other References, Terms of Delivery */}
          <div className="space-y-[2px]">
            {(
              [
                ['Mode/Terms of Payment', 'modeTermsOfPayment'],
                ['Other References', 'otherReferences'],
                ['Terms of Delivery', 'termsOfDelivery'],
              ] as const
            ).map(([label, key]) => (
              <div key={key} className="flex items-center">
                <label
                  htmlFor={`note-od-${key}`}
                  className="w-[126px] shrink-0 text-[10px] text-[#111827] leading-[18px]"
                >
                  {label}
                </label>
                <span className="mr-1">:</span>
                <input
                  id={`note-od-${key}`}
                  ref={(el) => {
                    inputRefs.current[key] = el;
                  }}
                  type="text"
                  value={value[key]}
                  onFocus={() => {
                    setFocusedField(key);
                    setListOpen(false);
                  }}
                  onChange={(e) => setField(key, e.target.value)}
                  className={`flex-1 min-w-0 ${dlgInputCls(focusedField === key)}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Hairline Separator */}
        <div className="my-3.5 border-t border-[#d1d5db]" />

        {/* Bottom Section: Dispatch Details (Delivery Note) / Receipt Details (Receipt Note) */}
        <div className="text-center font-bold underline text-[11px] mb-2">
          {mode === 'delivery' ? 'Dispatch Details' : 'Receipt Details'}
        </div>
        <div className="space-y-[2px]">
          {renderDispatchRow(
            mode === 'delivery' ? 'Dispatch Doc No.' : 'Receipt Doc No.',
            'dispatchDocNo',
          )}
          {renderDispatchRow(
            mode === 'delivery' ? 'Dispatched through' : 'Dispatch through',
            'dispatchThrough',
          )}
          {renderDispatchRow('Destination', 'destination')}
          {renderDispatchRow('Carrier Name/Agent', 'carrierName')}

          <div className="flex items-center">
            <label
              htmlFor="note-od-lrRrNo"
              className="w-[140px] shrink-0 text-[10.5px] text-[#111827] leading-[19px]"
            >
              Bill of Lading/LR-RR No.
            </label>
            <span className="mr-1.5 text-[#111827]">:</span>
            <input
              id="note-od-lrRrNo"
              ref={(el) => {
                inputRefs.current.lrRrNo = el;
              }}
              type="text"
              value={value.lrRrNo}
              onFocus={() => {
                setFocusedField('lrRrNo');
                setListOpen(false);
              }}
              onChange={(e) => setField('lrRrNo', e.target.value)}
              className={`w-[100px] ${dlgInputCls(focusedField === 'lrRrNo')}`}
            />
            <label htmlFor="note-od-lrRrDate" className="ml-3 mr-1 text-[10.5px] text-[#111827]">
              Date:
            </label>
            <input
              id="note-od-lrRrDate"
              ref={(el) => {
                inputRefs.current.lrRrDate = el;
              }}
              type="text"
              value={value.lrRrDate}
              onFocus={() => {
                setFocusedField('lrRrDate');
                setListOpen(false);
              }}
              onChange={(e) => setField('lrRrDate', e.target.value)}
              className={`w-[84px] tabular-nums ${dlgInputCls(focusedField === 'lrRrDate')}`}
            />
          </div>

          {renderDispatchRow('Motor Vehicle No.', 'motorVehicleNo')}
        </div>

        <div className="mt-4 pt-1.5 border-t border-[#e2e8f0] flex items-center justify-between text-[9.5px] text-[#475569]">
          <span>Esc: Back · Enter: Next</span>
          <button
            type="button"
            onClick={() =>
              onAccept(
                stateRef.current.selectedOrderNo,
                stateRef.current.selectedOrderDate,
                stateRef.current.value,
              )
            }
            className="text-[#1d5b91] font-semibold hover:underline cursor-pointer"
          >
            Ctrl+A: Accept
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * Rejections Out: Stock Item Allocations Dialog with floating
 * List of Tracking Numbers & List of Orders (exact match to Screenshots 3 & 4)
 * ============================================================================ */
export interface TrackingLookupRecord {
  trackingNo: string;
  itemName: string;
  godown: string;
  date: string;
  balanceQty: number;
  rate: number;
  unit?: string;
  orderNo?: string;
  partyLedger?: string;
  dueDate?: string;
}

export interface RejectionItemAllocationResult {
  trackingNo: string;
  orderNo: string;
  godown: string;
  dueDate: string;
  quantity: string;
  rate: string;
  discPct: string;
  amount: string;
}

interface RejectionItemAllocationsDialogProps {
  itemName: string;
  partyLedger: string;
  voucherDate: string;
  initial: RejectionItemAllocationResult;
  godownOptions: string[];
  godownBalances: Record<string, number>;
  trackingRecords: TrackingLookupRecord[];
  orderRecords: OrderLookupRecord[];
  orderTypeFilter?: 'Purchase Order' | 'Sales Order';
  unitLabel?: string;
  onAccept: (result: RejectionItemAllocationResult) => void;
  onCancel: () => void;
}

type RejAllocField = 'trackingNo' | 'orderNo' | 'location' | 'qty' | 'rate' | 'disc';

export const TallyRejectionItemAllocationsDialog: React.FC<RejectionItemAllocationsDialogProps> = ({
  itemName,
  partyLedger,
  voucherDate,
  initial,
  godownOptions,
  godownBalances,
  trackingRecords,
  orderRecords,
  orderTypeFilter = 'Purchase Order',
  unitLabel = 'Nos',
  onAccept,
  onCancel,
}) => {
  const [trackingNo, setTrackingNo] = useState(initial.trackingNo || '');
  const [orderNo, setOrderNo] = useState(initial.orderNo || '');
  const [godown, setGodown] = useState(initial.godown || '');
  const [dueDate, setDueDate] = useState(initial.dueDate || '');
  const [quantity, setQuantity] = useState(initial.quantity || '');
  const [rate, setRate] = useState(initial.rate || '');
  const [discPct, setDiscPct] = useState(initial.discPct || '');

  const [activeField, setActiveField] = useState<RejAllocField>('trackingNo');
  const [listMode, setListMode] = useState<'tracking' | 'order' | 'location' | null>('tracking');
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const trackRef = useRef<HTMLButtonElement | null>(null);
  const ordRef = useRef<HTMLButtonElement | null>(null);
  const locRef = useRef<HTMLButtonElement | null>(null);
  const qtyRef = useRef<HTMLInputElement | null>(null);
  const rateRef = useRef<HTMLInputElement | null>(null);
  const discRef = useRef<HTMLInputElement | null>(null);

  // Filter tracking records for the selected item (or party if item matches multiple)
  const matchedTrackingRecords = useMemo(() => {
    const byItem = trackingRecords.filter(
      (r) => r.itemName.trim().toLowerCase() === itemName.trim().toLowerCase(),
    );
    const pool = byItem.length > 0 ? byItem : trackingRecords;
    const byParty = partyLedger
      ? pool.filter(
          (r) => !r.partyLedger || r.partyLedger.trim().toLowerCase() === partyLedger.trim().toLowerCase(),
        )
      : pool;
    return byParty.length > 0 ? byParty : pool;
  }, [trackingRecords, itemName, partyLedger]);

  // Filter Purchase Orders (Rejections Out) or Sales Orders (Rejections In) matching item/party
  const matchedOrderRecords = useMemo(() => {
    const typedList = orderRecords.filter((o) => o.voucherType === orderTypeFilter);
    const sourceList = typedList.length > 0 ? typedList : orderRecords;
    const byParty = partyLedger
      ? sourceList.filter(
          (o) => o.partyLedger.trim().toLowerCase() === partyLedger.trim().toLowerCase(),
        )
      : sourceList;
    const pool = byParty.length > 0 ? byParty : sourceList;
    const byItem = pool.filter((o) =>
      o.items.some((it) => it.itemName.trim().toLowerCase() === itemName.trim().toLowerCase()),
    );
    return byItem.length > 0 ? byItem : pool;
  }, [orderRecords, orderTypeFilter, partyLedger, itemName]);

  const trackingOptions = useMemo(() => {
    const base = ['Not Applicable', ...matchedTrackingRecords.map((r) => r.trackingNo)];
    const unique = Array.from(new Set(base));
    const q = searchQuery.trim().toLowerCase();
    return q ? unique.filter((opt) => opt.toLowerCase().includes(q)) : unique;
  }, [matchedTrackingRecords, searchQuery]);

  const orderOptions = useMemo(() => {
    const base = ['Not Applicable', ...matchedOrderRecords.map((o) => o.orderNo)];
    const unique = Array.from(new Set(base));
    const q = searchQuery.trim().toLowerCase();
    return q ? unique.filter((opt) => opt.toLowerCase().includes(q)) : unique;
  }, [matchedOrderRecords, searchQuery]);

  const locationOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q ? godownOptions.filter((opt) => opt.toLowerCase().includes(q)) : godownOptions;
  }, [godownOptions, searchQuery]);

  const locationRightLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const gd of godownOptions) {
      map[gd] = `${godownBalances[gd] ?? 0} ${unitLabel}`;
    }
    return map;
  }, [godownOptions, godownBalances, unitLabel]);

  // Pre-highlight first actual tracking number if available (Screenshot 3)
  useEffect(() => {
    if (initial.trackingNo) {
      const idx = trackingOptions.indexOf(initial.trackingNo);
      setHighlightedIndex(idx >= 0 ? idx : 0);
    } else if (trackingOptions.length > 1) {
      setHighlightedIndex(1);
    } else {
      setHighlightedIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const qtyNum = Number(quantity) || 0;
  const rateNum = safeAmt(rate);
  const discNum = Number(discPct) || 0;
  const rowAmount = qtyNum * rateNum * (1 - discNum / 100);

  const buildResult = (overrides?: Partial<RejectionItemAllocationResult>): RejectionItemAllocationResult => {
    const finalQty = overrides?.quantity ?? quantity;
    const finalRate = overrides?.rate ?? rate;
    const finalDisc = overrides?.discPct ?? discPct;
    const qn = Number(finalQty) || 0;
    const rn = safeAmt(finalRate);
    const dn = Number(finalDisc) || 0;
    const amt = qn * rn * (1 - dn / 100);
    return {
      trackingNo: overrides?.trackingNo ?? trackingNo,
      orderNo: overrides?.orderNo ?? orderNo,
      godown: overrides?.godown ?? (godown || godownOptions[0] || ''),
      dueDate: overrides?.dueDate ?? (dueDate || voucherDate),
      quantity: finalQty,
      rate: finalRate,
      discPct: finalDisc,
      amount: amt > 0 ? String(Number(amt.toFixed(2))) : '',
    };
  };

  const focusField = (field: RejAllocField) => {
    setActiveField(field);
    setSearchQuery('');
    if (field === 'trackingNo') {
      setListMode('tracking');
      const idx = trackingNo
        ? trackingOptions.indexOf(trackingNo)
        : matchedTrackingRecords.length > 0
          ? 1
          : 0;
      setHighlightedIndex(idx >= 0 ? idx : 0);
    } else if (field === 'orderNo') {
      setListMode('order');
      const idx = orderNo
        ? orderOptions.indexOf(orderNo)
        : matchedOrderRecords.length > 0
          ? 1
          : 0;
      setHighlightedIndex(idx >= 0 ? idx : 0);
    } else if (field === 'location') {
      setListMode('location');
      const idx = godown ? godownOptions.indexOf(godown) : 0;
      setHighlightedIndex(idx >= 0 ? idx : 0);
    } else {
      setListMode(null);
    }
    requestAnimationFrame(() => {
      if (field === 'trackingNo') trackRef.current?.focus();
      else if (field === 'orderNo') ordRef.current?.focus();
      else if (field === 'location') locRef.current?.focus();
      else if (field === 'qty') qtyRef.current?.focus();
      else if (field === 'rate') rateRef.current?.focus();
      else if (field === 'disc') discRef.current?.focus();
    });
  };

  const pickTracking = (label: string) => {
    setSearchQuery('');
    if (label === 'Not Applicable') {
      setTrackingNo('');
      focusField('orderNo');
      return;
    }
    const found = matchedTrackingRecords.find((r) => r.trackingNo === label);
    setTrackingNo(label);
    if (found) {
      if (found.godown) setGodown(found.godown);
      if (found.balanceQty > 0 && !quantity) setQuantity(String(found.balanceQty));
      if (found.rate > 0 && !rate) setRate(String(found.rate));
      if (found.orderNo && !orderNo) setOrderNo(found.orderNo);
      if (found.dueDate && !dueDate) setDueDate(found.dueDate);
    }
    // Exact match to Screenshot 3 -> 4: move straight to Order No. with List of Orders open
    setActiveField('orderNo');
    setListMode('order');
    const targetOrd = found?.orderNo || orderNo;
    const ordList = ['Not Applicable', ...matchedOrderRecords.map((o) => o.orderNo)];
    const idx = targetOrd
      ? ordList.indexOf(targetOrd)
      : matchedOrderRecords.length > 0
        ? 1
        : 0;
    setHighlightedIndex(idx >= 0 ? idx : 0);
    requestAnimationFrame(() => ordRef.current?.focus());
  };

  const pickOrder = (label: string) => {
    setSearchQuery('');
    if (label === 'Not Applicable') {
      setOrderNo('');
      focusField('location');
      return;
    }
    const found = matchedOrderRecords.find((o) => o.orderNo === label);
    setOrderNo(label);
    if (found) {
      const matchedLine =
        found.items.find((it) => it.itemName.trim().toLowerCase() === itemName.trim().toLowerCase()) ??
        found.items[0];
      if (matchedLine) {
        if (matchedLine.godown && !godown) setGodown(matchedLine.godown);
        if (matchedLine.quantity > 0 && !quantity) setQuantity(String(matchedLine.quantity));
        if (matchedLine.rate > 0 && !rate) setRate(String(matchedLine.rate));
        if (matchedLine.dueDate && !dueDate) setDueDate(matchedLine.dueDate);
        if (matchedLine.discPct && !discPct) setDiscPct(matchedLine.discPct);
      }
    }
    focusField('location');
  };

  const pickLocation = (val: string) => {
    setSearchQuery('');
    setGodown(val);
    focusField('qty');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        e.stopPropagation();
        setListMode(null);
        onAccept(buildResult());
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (listMode !== null) {
        const activeList =
          listMode === 'tracking'
            ? trackingOptions
            : listMode === 'order'
              ? orderOptions
              : locationOptions;

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) =>
            activeList.length > 0 ? Math.min(prev + 1, activeList.length - 1) : 0,
          );
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setHighlightedIndex((prev) => Math.max(prev - 1, 0));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const chosen = activeList[highlightedIndex] ?? activeList[0];
          if (chosen !== undefined) {
            if (listMode === 'tracking') pickTracking(chosen);
            else if (listMode === 'order') pickOrder(chosen);
            else pickLocation(chosen);
          } else {
            setListMode(null);
          }
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setListMode(null);
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev.slice(0, -1));
          setHighlightedIndex(0);
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          e.stopPropagation();
          setSearchQuery((prev) => prev + e.key);
          setHighlightedIndex(0);
          return;
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (activeField === 'trackingNo') {
          focusField('trackingNo');
        } else if (activeField === 'orderNo') {
          focusField('orderNo');
        } else if (activeField === 'location') {
          focusField('location');
        } else if (activeField === 'qty') {
          focusField('rate');
        } else if (activeField === 'rate') {
          focusField('disc');
        } else if (activeField === 'disc') {
          onAccept(buildResult());
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const gridCols = 'grid-cols-[minmax(0,1.25fr)_72px_72px_36px_44px_84px]';

  return (
    <div
      className="absolute inset-0 z-30 bg-[#64748b]/45 flex items-start justify-center pt-[22px] pr-[120px] tally-stage-font select-none"
      role="dialog"
      aria-label={`Item Allocations for ${itemName}`}
    >
      <div className="relative w-[462px] h-[386px] bg-white border border-[#475569] shadow-xl flex flex-col justify-between text-[10.5px] text-[#111827]">
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Header matching Screenshots 3 & 4 */}
          <div className="px-3 py-1.5 text-center border-b border-[#94a3b8] text-[11px] shrink-0">
            <span>Item Allocations for : </span>
            <span className="font-bold">{itemName}</span>
          </div>

          {/* Column Headers */}
          <div
            className={`grid ${gridCols} gap-1 items-center px-2.5 py-[3px] border-b border-[#94a3b8] text-[10px] font-bold text-[#111827] shrink-0`}
          >
            <span>Location</span>
            <span className="text-right pr-1">Quantity</span>
            <span className="text-right pr-1">Rate</span>
            <span className="pl-0.5 font-normal">per</span>
            <span className="text-right pr-0.5 font-normal">Disc %</span>
            <span className="text-right">Amount</span>
          </div>

          <div className="flex-1 px-2.5 py-2 space-y-1.5">
            {/* Italic Tracking No. + Order No. row matching Screenshots 3 & 4 */}
            <div
              className={`flex items-center gap-3 px-1 py-[2px] text-[10px] italic ${
                activeField === 'trackingNo' || activeField === 'orderNo' ? 'bg-[#fdf2c6]/70' : ''
              }`}
            >
              <div className="flex items-center gap-1 min-w-[140px]">
                <span className="text-[#334155] shrink-0">Tracking No. :</span>
                <button
                  ref={trackRef}
                  type="button"
                  role="combobox"
                  aria-expanded={listMode === 'tracking'}
                  aria-haspopup="listbox"
                  aria-label="Tracking Number"
                  onClick={() => focusField('trackingNo')}
                  className={`min-w-[66px] text-left not-italic font-bold cursor-pointer truncate ${dlgInputCls(
                    activeField === 'trackingNo' || listMode === 'tracking',
                  )}`}
                >
                  {trackingNo || (listMode === 'tracking' ? '' : 'Not Applicable')}
                </button>
              </div>

              {(trackingNo !== '' || activeField !== 'trackingNo' || orderNo !== '') && (
                <div className="flex items-center gap-1 min-w-[140px]">
                  <span className="text-[#334155] shrink-0">Order No.:</span>
                  <button
                    ref={ordRef}
                    type="button"
                    role="combobox"
                    aria-expanded={listMode === 'order'}
                    aria-haspopup="listbox"
                    aria-label="Order Number"
                    onClick={() => focusField('orderNo')}
                    className={`min-w-[70px] text-left not-italic font-bold cursor-pointer truncate ${dlgInputCls(
                      activeField === 'orderNo' || listMode === 'order',
                    )}`}
                  >
                    {orderNo || (listMode === 'order' ? '' : 'Not Applicable')}
                  </button>
                </div>
              )}
            </div>

            {/* Allocation Data Row: Location | Quantity | Rate | per | Disc % | Amount */}
            <div className={`grid ${gridCols} gap-1 items-start pt-0.5`}>
              <button
                ref={locRef}
                type="button"
                role="combobox"
                aria-expanded={listMode === 'location'}
                aria-haspopup="listbox"
                aria-label="Allocation location"
                onClick={() => focusField('location')}
                className={`w-full text-left leading-[13px] cursor-pointer px-1 py-0.5 border ${
                  activeField === 'location' || listMode === 'location'
                    ? 'bg-[#fdf2c6] border-[#2c649c] font-bold'
                    : 'bg-transparent border-transparent hover:border-[#cbd5e1]'
                }`}
              >
                {godown || <span className="text-[#64748b]">Select</span>}
              </button>

              <div className="flex items-center justify-end gap-0.5">
                <input
                  ref={qtyRef}
                  type="text"
                  aria-label="Allocation quantity"
                  value={quantity}
                  onFocus={() => {
                    setActiveField('qty');
                    setListMode(null);
                  }}
                  onChange={(e) => setQuantity(e.target.value)}
                  className={`w-[44px] text-right tabular-nums ${dlgInputCls(activeField === 'qty')}`}
                />
                {quantity && (
                  <span className="text-[9.5px] font-bold text-[#111827]">{unitLabel}</span>
                )}
              </div>

              <input
                ref={rateRef}
                type="text"
                aria-label="Allocation rate"
                value={rate}
                onFocus={() => {
                  setActiveField('rate');
                  setListMode(null);
                }}
                onChange={(e) => setRate(e.target.value)}
                className={`w-full text-right tabular-nums ${dlgInputCls(activeField === 'rate')}`}
              />

              <span className="text-[10px] pl-0.5 leading-[18px] text-[#111827]">
                {rate ? unitLabel : ''}
              </span>

              <input
                ref={discRef}
                type="text"
                aria-label="Allocation discount percent"
                value={discPct}
                onFocus={() => {
                  setActiveField('disc');
                  setListMode(null);
                }}
                onChange={(e) => setDiscPct(e.target.value)}
                className={`w-full text-right tabular-nums font-normal ${dlgInputCls(
                  activeField === 'disc',
                )}`}
              />

              <span className="text-right font-bold tabular-nums leading-[18px]">
                {rowAmount > 0 ? fmtMoney(rowAmount) : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom double-underlined total row matching Screenshots 3 & 4 */}
        <div className="px-2.5 pb-2 pt-1 shrink-0">
          <div className="ml-[120px] border-t border-[#94a3b8] border-b-[3px] border-double border-b-[#64748b] py-[2px] px-1 flex items-center justify-between text-[10.5px] font-bold tabular-nums min-h-[20px]">
            <span>{qtyNum > 0 ? `${qtyNum} ${unitLabel}` : ''}</span>
            <span>{rowAmount > 0 ? fmtMoney(rowAmount) : ''}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-[#475569]">
            <span>Esc: Cancel · Enter: Next</span>
            <button
              type="button"
              onClick={() => onAccept(buildResult())}
              className="text-[#1d5b91] font-semibold hover:underline cursor-pointer"
            >
              Ctrl+A: Accept
            </button>
          </div>
        </div>

        {/* Floating blue-header List of Tracking Numbers (exact match to Screenshot 3) */}
        {listMode === 'tracking' && (
          <div
            role="listbox"
            aria-label="List of Tracking Numbers"
            className="absolute left-[146px] top-[2px] z-40 w-[338px] bg-[#e6f2fa] border border-[#4f7ba5] shadow-lg text-[10px] flex flex-col"
          >
            <div className="bg-[#2c649c] text-white px-2.5 py-[3px] font-semibold text-[11px]">
              List of Tracking Numbers
            </div>
            <div className="grid grid-cols-[1.1fr_1.1fr_0.9fr_0.8fr_0.7fr] gap-1 px-2 py-[2px] border-b border-[#9fbcd6] text-[9.5px] text-[#111827]">
              <span>Name</span>
              <span>Location</span>
              <span>Date</span>
              <span className="text-right">Balance</span>
              <span className="text-right">Rate</span>
            </div>
            <div className="px-2 py-[2px] flex justify-end text-[9.5px] border-b border-[#9fbcd6]">
              <span className="font-medium text-[#111827]">New Number</span>
            </div>
            {searchQuery && (
              <div className="px-2 py-0.5 bg-white border-b border-[#bfd6e8] text-[9.5px] text-[#334155]">
                Filter: <span className="font-bold">{searchQuery}</span>
              </div>
            )}
            <div className="max-h-[168px] overflow-y-auto py-0.5">
              {trackingOptions.map((opt, idx) => {
                const active = idx === highlightedIndex;
                const matched = matchedTrackingRecords.find((r) => r.trackingNo === opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => pickTracking(opt)}
                    className={`w-full px-2 py-[2px] grid grid-cols-[1.1fr_1.1fr_0.9fr_0.8fr_0.7fr] gap-1 text-left cursor-pointer items-center ${
                      active
                        ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                        : 'text-[#111827] hover:bg-[#cde3f5]'
                    }`}
                  >
                    <span className="truncate">
                      {opt === 'Not Applicable' ? '♦ Not Applicable' : opt}
                    </span>
                    <span className="truncate text-[9px] text-[#334155]">
                      {matched?.godown ?? ''}
                    </span>
                    <span className="truncate text-[9px] tabular-nums text-[#334155]">
                      {matched?.date ?? ''}
                    </span>
                    <span className="text-right text-[9px] tabular-nums italic">
                      {matched && matched.balanceQty > 0
                        ? `${matched.balanceQty} ${matched.unit || unitLabel}`
                        : ''}
                    </span>
                    <span className="text-right text-[9px] tabular-nums italic">
                      {matched && matched.rate > 0 ? fmtMoney(matched.rate) : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Floating blue-header List of Orders (exact match to Screenshot 4) */}
        {listMode === 'order' && (
          <div
            role="listbox"
            aria-label="List of Orders"
            className="absolute left-[260px] top-[2px] z-40 w-[262px] bg-[#e6f2fa] border border-[#4f7ba5] shadow-lg text-[10px] flex flex-col"
          >
            <div className="bg-[#2c649c] text-white px-2.5 py-[3px] font-semibold text-[11px]">
              List of Orders
            </div>
            <div className="grid grid-cols-[1.1fr_1.1fr_0.9fr_0.8fr] gap-1 px-2 py-[2px] border-b border-[#9fbcd6] text-[9.5px] text-[#111827]">
              <span>Name</span>
              <span>Location</span>
              <span>Due On</span>
              <span className="text-right">Balance</span>
            </div>
            <div className="px-2 py-[2px] flex justify-end text-[9.5px] border-b border-[#9fbcd6]">
              <span className="font-medium text-[#111827]">New Number</span>
            </div>
            {searchQuery && (
              <div className="px-2 py-0.5 bg-white border-b border-[#bfd6e8] text-[9.5px] text-[#334155]">
                Filter: <span className="font-bold">{searchQuery}</span>
              </div>
            )}
            <div className="max-h-[168px] overflow-y-auto py-0.5">
              {orderOptions.map((opt, idx) => {
                const active = idx === highlightedIndex;
                const matched = matchedOrderRecords.find((o) => o.orderNo === opt);
                const matchedItem = matched?.items.find(
                  (it) => it.itemName.trim().toLowerCase() === itemName.trim().toLowerCase(),
                ) ?? matched?.items[0];
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => pickOrder(opt)}
                    className={`w-full px-2 py-[2px] grid grid-cols-[1.1fr_1.1fr_0.9fr_0.8fr] gap-1 text-left cursor-pointer items-center ${
                      active
                        ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                        : 'text-[#111827] hover:bg-[#cde3f5]'
                    }`}
                  >
                    <span className="truncate">
                      {opt === 'Not Applicable' ? '♦ Not Applicable' : opt}
                    </span>
                    <span className="truncate text-[9px] text-[#334155]">
                      {matchedItem?.godown ?? ''}
                    </span>
                    <span className="truncate text-[9px] tabular-nums text-[#334155]">
                      {matchedItem?.dueDate || matched?.orderDate || ''}
                    </span>
                    <span className="text-right text-[9px] tabular-nums italic">
                      {matchedItem && matchedItem.quantity > 0
                        ? `${matchedItem.quantity} ${unitLabel}`
                        : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right-side blue-header List of Locations */}
      {listMode === 'location' && (
        <TallyRightListPanel
          title="List of Locations"
          options={locationOptions}
          optionRightLabels={locationRightLabels}
          utilityLinks={['Create']}
          highlightedIndex={highlightedIndex}
          selectedValue={godown}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setHighlightedIndex(0);
          }}
          onHighlightIndexChange={setHighlightedIndex}
          onSelect={pickLocation}
          onClose={() => setListMode(null)}
        />
      )}
    </div>
  );
};
