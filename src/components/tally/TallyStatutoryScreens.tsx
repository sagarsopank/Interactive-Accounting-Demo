import React from 'react';
import { Search } from 'lucide-react';
import { TallyYesNoPopup } from './TallyYesNoPopup';

export type YesNoFieldKey =
  | 'enableGst'
  | 'enableTds'
  | 'setAlterPersonResp'
  | 'ledgerIsTdsDeductible';

interface StatutoryScreenProps {
  formState: Record<string, string>;
  activeField?: string;
  highlightTarget?: string;
  onFieldChange: (key: string, value: string) => void;
  openYesNoField?: YesNoFieldKey | null;
  yesNoHighlight?: 'Yes' | 'No';
  onOpenYesNo?: (key: YesNoFieldKey) => void;
  onYesNoHighlightChange?: (value: 'Yes' | 'No') => void;
  onYesNoSelect?: (key: YesNoFieldKey, value: 'Yes' | 'No') => void;
  isRegListOpen?: boolean;
  regOptions?: readonly string[];
  regSearchQuery?: string;
  regHighlightedIndex?: number;
  onToggleRegList?: () => void;
  onRegHighlightChange?: (index: number) => void;
  onRegSelect?: (value: string) => void;
}

const yesNoClass = (isActive: boolean, isHighlighted = false) =>
  `px-1 text-[10.5px] font-bold border outline-none cursor-pointer ${
    isHighlighted
      ? 'bg-[#fdf2c6] border-transparent text-[#111827] tally-target-active'
      : isActive
        ? 'bg-[#fdf2c6] border-[#2c649c] text-[#111827]'
        : 'bg-transparent border-transparent text-[#111827]'
  }`;

const textFieldClass = (isActive: boolean, isHighlighted = false) =>
  `px-1 h-[19px] text-[10.5px] font-bold border outline-none ${
    isHighlighted
      ? 'bg-[#fdf2c6] border-transparent text-[#111827] tally-target-active'
      : isActive
        ? 'bg-[#fdf2c6] border-[#2c649c] text-[#111827]'
        : 'bg-transparent border-transparent text-[#111827] focus:bg-[#fdf2c6] focus:border-[#2c649c]'
  }`;

export const TallyF11FeaturesScreen: React.FC<StatutoryScreenProps> = ({
  formState,
  activeField,
  highlightTarget,
  openYesNoField,
  yesNoHighlight = 'Yes',
  onOpenYesNo,
  onYesNoHighlightChange,
  onYesNoSelect,
}) => {
  const companyLabel = formState.companyName?.trim() || 'Tavish Electronics';

  return (
    <div className="relative flex-1 bg-[#64748b]/45 flex items-center justify-center tally-stage-font select-none">
      <div className="w-[54%] min-w-[540px] bg-white border border-[#64748b] shadow-lg px-3.5 py-2.5 text-[10.5px] text-[#111827]">
        <div className="font-bold border-b border-[#cbd5e1] pb-1.5 mb-2">
          Company: {companyLabel}
        </div>

        <div className="text-[10px] italic space-y-0.5 mb-2.5">
          <div className="flex">
            <span className="w-[115px]">Show more features</span>
            <span className="mr-1">:</span>
            <span className="font-bold not-italic">Yes</span>
          </div>
          <div className="flex">
            <span className="w-[115px]">Show all features</span>
            <span className="mr-1">:</span>
            <span className="font-bold not-italic">Yes</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Left column: Accounting & Inventory */}
          <div className="border-r border-[#cbd5e1] pr-3 space-y-3">
            <div>
              <div className="font-bold underline mb-1">Accounting</div>
              <div className="flex justify-between items-center">
                <span>Maintain Accounts</span>
                <span className={yesNoClass(activeField === 'maintainAccounts')}>: Yes</span>
              </div>
              <div className="flex justify-between pl-2">
                <span>Enable Bill-wise entry</span>
                <span className="font-bold">: Yes</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Cost Centres</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Interest Calculation</span>
                <span className="font-bold">: No</span>
              </div>
            </div>

            <div>
              <div className="font-bold underline mb-1">Inventory</div>
              <div className="flex justify-between">
                <span>Maintain Inventory</span>
                <span className="font-bold">: Yes</span>
              </div>
              <div className="flex justify-between pl-2">
                <span>Integrate Accounts with Inventory</span>
                <span className="font-bold">: Yes</span>
              </div>
              <div className="flex justify-between">
                <span>Enable multiple Price Levels</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Batches</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between pl-2 text-[#94a3b8]">
                <span>Maintain Expiry Date for Batches</span>
                <span>: No</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Job Order Processing</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between">
                <span>Use Discount column in invoices</span>
                <span className="font-bold">: No</span>
              </div>
            </div>
          </div>

          {/* Right column: Taxation, Online Access, Payroll, Others */}
          <div className="space-y-3">
            <div>
              <div className="font-bold underline mb-1">Taxation</div>
              <div className="flex justify-between items-center py-[1px]">
                <span>Enable Goods and Services Tax (GST)</span>
                <div className="relative">
                  <button
                    id="tally-enable-gst"
                    data-walkthrough-target="enableGst"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={openYesNoField === 'enableGst'}
                    onClick={() => onOpenYesNo?.('enableGst')}
                    className={yesNoClass(
                      activeField === 'enableGst',
                      highlightTarget === 'enableGst',
                    )}
                  >
                    : {formState.enableGst || 'No'}
                  </button>
                  {openYesNoField === 'enableGst' && (
                    <TallyYesNoPopup
                      label="Enable GST"
                      highlightedValue={yesNoHighlight}
                      onHighlightChange={(val) => onYesNoHighlightChange?.(val)}
                      onSelect={(val) => onYesNoSelect?.('enableGst', val)}
                    />
                  )}
                </div>
              </div>
              <div className="flex justify-between items-center pl-2 py-[1px]">
                <span>Set/Alter Company GST Rate Details</span>
                <span className="font-bold">: {formState.setAlterGst || 'No'}</span>
              </div>
              <div className="flex justify-between items-center py-[1px]">
                <span>Enable Tax Deducted at Source (TDS)</span>
                <div className="relative">
                  <button
                    id="tally-enable-tds"
                    data-walkthrough-target="enableTds"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={openYesNoField === 'enableTds'}
                    onClick={() => onOpenYesNo?.('enableTds')}
                    className={yesNoClass(
                      activeField === 'enableTds',
                      highlightTarget === 'enableTds',
                    )}
                  >
                    : {formState.enableTds || 'No'}
                  </button>
                  {openYesNoField === 'enableTds' && (
                    <TallyYesNoPopup
                      label="Enable TDS"
                      highlightedValue={yesNoHighlight}
                      onHighlightChange={(val) => onYesNoHighlightChange?.(val)}
                      onSelect={(val) => onYesNoSelect?.('enableTds', val)}
                    />
                  )}
                </div>
              </div>
              <div className="flex justify-between">
                <span>Enable Tax Collected at Source (TCS)</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Value Added Tax (VAT)</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Excise</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Service Tax</span>
                <span className="font-bold">: No</span>
              </div>
            </div>

            <div>
              <div className="font-bold underline mb-1">Online Access</div>
              <div className="flex justify-between">
                <span>Enable Browser Access for Reports</span>
                <span className="font-bold">: Yes</span>
              </div>
              <div className="flex justify-between">
                <span>Enable Tally.NET Services</span>
                <span className="font-bold">: No</span>
              </div>
            </div>

            <div>
              <div className="font-bold underline mb-1">Others</div>
              <div className="flex justify-between">
                <span>Enable multiple addresses</span>
                <span className="font-bold">: No</span>
              </div>
              <div className="flex justify-between">
                <span>Mark modified vouchers</span>
                <span className="font-bold">: No</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TallyGstDetailsScreen: React.FC<StatutoryScreenProps> = ({
  formState,
  activeField,
  highlightTarget,
  onFieldChange,
  isRegListOpen = false,
  regOptions = ['Regular', 'Composition', 'Regular - SEZ'],
  regSearchQuery = '',
  regHighlightedIndex = 0,
  onToggleRegList,
  onRegHighlightChange,
  onRegSelect,
}) => {
  return (
    <div className="relative flex-1 bg-[#64748b]/45 flex items-center justify-center tally-stage-font">
      <div className="relative w-[84%] h-[82%] bg-white border border-[#64748b] shadow-lg px-4 py-3 text-[10.5px] text-[#111827] flex flex-col justify-between">
        <div>
          <div className="text-center font-bold underline mb-2">GST Details</div>
          <div className="flex items-center pb-2 mb-3 border-b border-[#cbd5e1]">
            <span className="w-[15%]">Registration status</span>
            <span className="mr-1">:</span>
            <span className="font-bold">Active</span>
          </div>

          <div className="grid grid-cols-[1fr_0.9fr] gap-[132px]">
            {/* Left Column: GST Registration Details */}
            <div data-keep-clear="gst-left-col" className="space-y-1.5 relative">
              <div className="font-bold underline mb-1.5">GST Registration Details</div>

              <div className="flex items-center">
                <span className="w-[46%]">State</span>
                <span className="mr-1">:</span>
                <span className="font-bold px-1">{formState.state || 'Maharashtra'}</span>
              </div>

              <div className="flex items-center">
                <label htmlFor="tally-reg-type" className="w-[46%]">
                  Registration type
                </label>
                <span className="mr-1">:</span>
                <button
                  id="tally-reg-type"
                  data-walkthrough-target="registrationType"
                  type="button"
                  role="combobox"
                  aria-expanded={isRegListOpen}
                  aria-haspopup="listbox"
                  aria-label="Registration type"
                  onClick={onToggleRegList}
                  className={`w-[36%] h-[19px] text-left cursor-pointer truncate ${textFieldClass(
                    activeField === 'registrationType' || isRegListOpen,
                    highlightTarget === 'registrationType',
                  )}`}
                >
                  {formState.registrationType || (
                    <span className="font-normal text-[#64748b]">Select type</span>
                  )}
                </button>
              </div>

              <div className="flex items-center">
                <span className="w-[46%]">Assessee of Other Territory</span>
                <span className="mr-1">:</span>
                <span className="font-bold px-1">{formState.otherTerritory || 'No'}</span>
              </div>

              <div className="flex items-center">
                <label htmlFor="tally-gstin" className="w-[46%]">
                  GSTIN/UIN
                </label>
                <span className="mr-1">:</span>
                <input
                  id="tally-gstin"
                  data-walkthrough-target="gstin"
                  type="text"
                  value={formState.gstin || ''}
                  onChange={(e) => onFieldChange('gstin', e.target.value.toUpperCase())}
                  placeholder="27ATDEF2574A1TD"
                  className={`w-[46%] font-mono tracking-tight ${textFieldClass(
                    activeField === 'gstin',
                    highlightTarget === 'gstin',
                  )}`}
                />
              </div>

              <div className="flex items-center">
                <span className="w-[46%]">Periodicity of GSTR-1</span>
                <span className="mr-1">:</span>
                <span className="font-bold px-1">{formState.periodicity || 'Monthly'}</span>
              </div>

              <div className="pt-3">
                <div className="font-bold underline mb-1">Connected GST Details</div>
                <div className="flex items-center">
                  <span className="w-[46%]">GST Username</span>
                  <span className="mr-1">:</span>
                </div>
                <div className="flex items-center">
                  <span className="w-[46%]">Mode of Filing</span>
                  <span className="mr-1">:</span>
                  <span className="font-bold">♦ Not Applicable</span>
                </div>
              </div>

              <div className="pt-3">
                <div className="font-bold underline mb-1">e-Invoice Details</div>
                <div className="flex items-center">
                  <span className="w-[46%]">e-Invoicing applicable</span>
                  <span className="mr-1">:</span>
                  <span className="font-bold">{formState.eInvoice || 'No'}</span>
                </div>
              </div>

              {/* Authentic blue popup dropdown opened on click, typing, or Enter — sits cleanly in the column gutter */}
              {isRegListOpen && (
                <div
                  data-keep-clear="reg-popup"
                  data-dropdown-open="true"
                  role="listbox"
                  aria-label="Registration Types"
                  className="absolute left-[calc(100%+4px)] top-[24px] w-[120px] bg-[#dfeef9] border border-[#2c649c] shadow-md z-30 text-[10.5px]"
                >
                  <div className="bg-[#2c649c] text-white font-semibold px-2 py-0.5 text-[10px]">
                    Registration Types
                  </div>
                  {regSearchQuery.length > 0 && (
                    <div className="bg-white border-b border-[#b9cfe0] px-1.5 py-0.5 flex items-center gap-1 text-[10px]">
                      <Search className="w-2.5 h-2.5 text-[#2c649c] shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-[#111827] truncate">{regSearchQuery}</span>
                    </div>
                  )}
                  {regOptions.length === 0 ? (
                    <div className="px-2 py-1 text-[10px] italic text-[#475569]">No match</div>
                  ) : (
                    regOptions.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        role="option"
                        aria-selected={idx === regHighlightedIndex}
                        onMouseEnter={() => onRegHighlightChange?.(idx)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => onRegSelect?.(opt)}
                        className={`w-full text-left px-2 py-0.5 cursor-pointer transition-colors ${
                          idx === regHighlightedIndex
                            ? 'bg-[#ffc93c] text-[#111827] font-semibold'
                            : 'text-[#1d5b91] hover:bg-[#cde3f5]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Right Column: e-Way Bill Details */}
            <div className="space-y-1.5">
              <div className="font-bold underline mb-1.5">e-Way Bill Details</div>
              <div className="flex items-center">
                <span className="w-[46%]">e-Way Bill applicable</span>
                <span className="mr-1">:</span>
                <span className="font-bold">{formState.eWayBill || 'Yes'}</span>
              </div>
              <div className="flex items-center">
                <span className="w-[46%]">Applicable from</span>
                <span className="mr-1">:</span>
                <span className="font-bold tabular-nums">{formState.eWayFrom || '1-Apr-26'}</span>
              </div>
              <div className="flex items-center">
                <span className="w-[46%]">Applicable for intrastate</span>
                <span className="mr-1">:</span>
                <span className="font-bold">{formState.eWayIntrastate || 'Yes'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#cbd5e1] pt-2 flex items-center text-[10.5px]">
          <span className="w-[26%]">Create another GST Registration for the Company</span>
          <span className="mr-1">:</span>
          <span className="font-bold">No</span>
        </div>
      </div>
    </div>
  );
};

export const TallyTdsDetailsScreen: React.FC<StatutoryScreenProps> = ({
  formState,
  activeField,
  highlightTarget,
  onFieldChange,
  openYesNoField,
  yesNoHighlight = 'Yes',
  onOpenYesNo,
  onYesNoHighlightChange,
  onYesNoSelect,
}) => {
  return (
    <div className="relative flex-1 bg-[#64748b]/45 flex items-center justify-center tally-stage-font">
      <div className="w-[33%] min-w-[330px] bg-white border border-[#64748b] shadow-lg px-3 py-3 text-[10.5px] text-[#111827] space-y-1">
        <div className="text-center font-bold underline pb-1.5">
          Company TDS Deductor Details
        </div>

        <div className="flex items-center">
          <label htmlFor="tally-tan-reg" className="w-[60%]">
            TAN registration number
          </label>
          <span className="mr-1">:</span>
          <input
            id="tally-tan-reg"
            data-walkthrough-target="tanRegNo"
            type="text"
            value={formState.tanRegNo || ''}
            onChange={(e) => {
              const val = e.target.value.toUpperCase();
              onFieldChange('tanRegNo', val);
              onFieldChange('tanNumber', val);
            }}
            placeholder="MUMG12345K"
            className={`w-[36%] font-mono ${textFieldClass(
              activeField === 'tanRegNo',
              highlightTarget === 'tanRegNo',
            )}`}
          />
        </div>

        <div className="flex items-center">
          <span className="w-[60%]">Tax deduction Account Number (TAN)</span>
          <span className="mr-1">:</span>
          <span className="font-bold font-mono px-1">{formState.tanNumber || '—'}</span>
        </div>

        <div className="flex items-center">
          <span className="w-[60%]">Deductor type</span>
          <span className="mr-1">:</span>
          <span className="font-bold px-1">{formState.deductorType || 'Company'}</span>
        </div>

        <div className="flex items-center">
          <span className="w-[60%]">Deductor branch/division</span>
          <span className="mr-1">:</span>
          <span className="font-bold px-1">{formState.deductorBranch || 'Manager'}</span>
        </div>

        <div className="flex items-center">
          <span className="w-[60%]">Set/alter details of person responsible</span>
          <span className="mr-1">:</span>
          <div className="relative">
            <button
              id="tally-set-alter-person"
              data-walkthrough-target="setAlterPersonResp"
              type="button"
              aria-haspopup="listbox"
              aria-expanded={openYesNoField === 'setAlterPersonResp'}
              onClick={() => onOpenYesNo?.('setAlterPersonResp')}
              className={yesNoClass(
                activeField === 'setAlterPersonResp',
                highlightTarget === 'setAlterPersonResp',
              )}
            >
              {formState.setAlterPersonResp || 'No'}
            </button>
            {openYesNoField === 'setAlterPersonResp' && (
              <TallyYesNoPopup
                label="Set/alter details of person responsible"
                highlightedValue={yesNoHighlight}
                onHighlightChange={(val) => onYesNoHighlightChange?.(val)}
                onSelect={(val) => onYesNoSelect?.('setAlterPersonResp', val)}
              />
            )}
          </div>
        </div>

        <div className="pt-2.5 text-center font-bold underline">Rate & Exemption Details</div>
        <div className="flex items-center">
          <span className="w-[60%]">Ignore IT exemption limit for TDS</span>
          <span className="mr-1">:</span>
          <span className="font-bold px-1">No</span>
        </div>
        <div className="flex items-center">
          <span className="w-[60%]">Activate TDS for stock items</span>
          <span className="mr-1">:</span>
          <span className="font-bold px-1">No</span>
        </div>
      </div>
    </div>
  );
};

export const TallyPersonResponsibleScreen: React.FC<StatutoryScreenProps> = ({
  formState,
  activeField,
  highlightTarget,
  onFieldChange,
}) => {
  const row = (label: string, key: string, placeholder = '') => (
    <div className="flex items-center">
      <label htmlFor={`resp-${key}`} className="w-[34%] text-[10.5px]">
        {label}
      </label>
      <span className="mr-1">:</span>
      <input
        id={`resp-${key}`}
        data-walkthrough-target={key}
        type="text"
        value={formState[key] || ''}
        onChange={(e) => onFieldChange(key, e.target.value)}
        placeholder={placeholder}
        className={`flex-1 min-w-0 ${textFieldClass(
          activeField === key,
          highlightTarget === key,
        )}`}
      />
    </div>
  );

  return (
    <div className="relative flex-1 bg-[#64748b]/45 flex items-center justify-center tally-stage-font">
      <div className="w-[41%] min-w-[390px] h-[84%] bg-white border border-[#64748b] shadow-lg px-3 py-3 text-[10.5px] text-[#111827] flex flex-col justify-between">
        <div className="space-y-1">
          <div className="text-center font-bold underline pb-2">Person Responsible Details</div>
          {row('Name', 'respName', 'Mr. Rachin Kale')}
          <div className="flex items-center">
            <span className="w-[34%]">Son/daughter of</span>
            <span className="mr-1">:</span>
          </div>
          {row('Designation', 'respDesignation', 'Manager')}
          {row('PAN', 'respPan', 'VAAGC1234K')}

          <div className="h-2" />
          {row('Flat no.', 'respFlat', 'Shop No. 12 Rajlaxmi Society')}
          {row('Name of the premises', 'respBuilding', 'Udan East Mumbai - 400063')}
          <div className="flex items-center">
            <span className="w-[34%]">Road/Street/Lane</span>
            <span className="mr-1">:</span>
          </div>
          <div className="flex items-center">
            <span className="w-[34%]">Town/City/District</span>
            <span className="mr-1">:</span>
          </div>
          {row('State', 'respState', 'Maharashtra')}
          {row('Pincode', 'respPincode', '400063')}

          <div className="h-2" />
          {row('Mobile no.', 'respMobile')}
          {row('E-mail ID', 'respEmail')}
        </div>

        <div className="text-[9.5px] italic text-[#475569] border-t border-[#e2e8f0] pt-1.5">
          (Note: All the above details will be used in Challan, Forms & Returns)
        </div>
      </div>
    </div>
  );
};
