export type ScreenType =
  | 'gateway'
  | 'company-menu'
  | 'company-creation'
  | 'f11-features'
  | 'gst-details'
  | 'tds-details'
  | 'person-responsible'
  | 'master-creation'
  | 'group-creation'
  | 'cost-category-creation'
  | 'cost-centre-creation'
  | 'stock-group-creation'
  | 'stock-category-creation'
  | 'stock-item-creation'
  | 'unit-creation'
  | 'godown-creation'
  | 'tds-nature-creation'
  | 'ledger-creation'
  | 'voucher-journal'
  | 'voucher-payment'
  | 'item-invoice-voucher'
  | 'display-more-reports'
  | 'statutory-reports'
  | 'tds-reports'
  | 'tds-outstandings'
  | 'master-alteration'
  | 'voucher-type-alteration'
  | 'voucher-type-numbering'
  | 'order-voucher'
  | 'stock-journal'
  | 'physical-stock';

export interface HotspotRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right' | 'bottom-right' | 'bottom-left';

export interface FormPrefillData {
  // Company Creation fields
  companyName?: string;
  mailingName?: string;
  address?: string;
  state?: string;
  country?: string;
  pincode?: string;
  telephone?: string;
  mobile?: string;
  email?: string;
  fyFrom?: string;
  booksFrom?: string;
  // F11 Features fields
  enableGst?: 'Yes' | 'No';
  setAlterGst?: 'Yes' | 'No';
  enableTds?: 'Yes' | 'No';
  // GST Registration Alteration fields
  registrationType?: 'Regular' | 'Composition' | 'Regular - SEZ' | '';
  otherTerritory?: 'Yes' | 'No';
  gstin?: string;
  periodicity?: 'Monthly' | 'Quarterly';
  eWayBill?: 'Yes' | 'No';
  eWayFrom?: string;
  eWayIntrastate?: 'Yes' | 'No';
  eInvoice?: 'Yes' | 'No';
  // TDS Deductor Details fields
  tanRegNo?: string;
  tanNumber?: string;
  deductorType?: string;
  deductorBranch?: string;
  setAlterPersonResp?: 'Yes' | 'No';
  // Person Responsible Details fields
  respName?: string;
  respDesignation?: string;
  respPan?: string;
  respFlat?: string;
  respBuilding?: string;
  respState?: string;
  respPincode?: string;
  respMobile?: string;
  respEmail?: string;
  // Module 2: TDS Nature of Payment Creation fields
  nopName?: string;
  nopSection?: string;
  nopPaymentCode?: string;
  nopRemittanceCode?: string;
  nopRateIndividual?: string;
  nopRateOthers?: string;
  nopThreshold?: string;
  // Module 2: Ledger Creation fields
  ledgerName?: string;
  ledgerUnder?: string;
  ledgerIsTdsApplicable?: string;
  ledgerNatureOfPayment?: string;
  ledgerIsTdsDeductible?: 'Yes' | 'No';
  ledgerDeducteeType?: string;
  ledgerPan?: string;
  ledgerDutyType?: string;
  // Module 2: Voucher Entry fields
  vchDrLedger?: string;
  vchDrAmount?: string;
  vchCrLedger1?: string;
  vchCrAmount1?: string;
  vchCrLedger2?: string;
  vchCrAmount2?: string;
  vchNarration?: string;
}

export type TopicProgressMap = Record<string, boolean>;

export interface StepValidationRule {
  field: keyof FormPrefillData;
  expected: string;
  /** Optional format regex applied after trimming and uppercasing. */
  formatRegex?: string;
  formatMessage?: string;
  errorMessage: string;
  focusId: string;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
  focusId?: string;
}

export interface DemoStep {
  id: string;
  screenType: ScreenType;
  /** Optional URL to display a real TallyPrime screenshot instead of the simulated React screen. */
  screenshotUrl: string | null;
  title: string;
  instruction: string;
  shortcut: string;
  /** Percentage coordinates (0–100) used when rendering a real screenshotUrl step. */
  hotspot: HotspotRect;
  tooltipPosition: TooltipPlacement;
  /** Real DOM control identifier highlighted tightly with the blinking blue border. */
  activeField?: string;
  /** When true, picking the right toggle/dropdown choice auto-advances immediately. */
  autoAdvanceOnSelect?: boolean;
  /** Optional hint revealed only when the learner clicks Show Hint in the floating card. */
  hintText?: string;
  /** Validation rules enforced before advancing on this step. */
  validations?: StepValidationRule[];
  /** Optional prefill reference data preserved for authoring. */
  prefillData?: FormPrefillData;
}

export interface DemoTopic {
  id: string;
  module: string;
  title: string;
  description: string;
  duration: string;
  steps: DemoStep[];
}

export interface DemoModuleGroup {
  moduleName: string;
  topics: DemoTopic[];
}

export interface AuthUser {
  name: string;
  email: string;
  isGuest: boolean;
}
