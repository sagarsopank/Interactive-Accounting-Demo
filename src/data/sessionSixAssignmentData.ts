import type { LedgerAssignment, LedgerGroupBlock, LedgerTaskItem } from '../types/assignments';
import { SESSION_FIVE_ASSIGNMENTS } from './sessionFiveAssignmentData';

function flattenLedgers(prefix: string, groups: LedgerGroupBlock[]): LedgerTaskItem[] {
  const items: LedgerTaskItem[] = [];
  let order = 1;
  for (const block of groups) {
    for (const ledgerName of block.ledgers) {
      items.push({
        id: `${prefix}-l-${String(order).padStart(2, '0')}`,
        order,
        ledgerName,
        subGroupName: block.subGroupName,
        primaryGroup: block.primaryGroup,
      });
      order += 1;
    }
  }
  return items;
}

const jmdGroups: LedgerGroupBlock[] = [
  {
    subGroupName: 'Worker Wages',
    primaryGroup: 'Direct Expenses',
    ledgers: [
      'Factory Wages A/c',
      'Tailoring Wages A/c',
      'Loading Wages A/c',
    ],
  },
  {
    subGroupName: 'Design & Work Charges',
    primaryGroup: 'Direct Expenses',
    ledgers: [
      'Design Charges A/c',
      'Brand Fee A/c',
      'Dyeing Charges A/c',
    ],
  },
  {
    subGroupName: 'Travel Expenses',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Local Travel A/c',
      'Outstation Travel A/c',
      'Staff Hotel Bill A/c',
    ],
  },
  {
    subGroupName: 'Staff Salary',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Monthly Salary A/c',
      'Sales Commission A/c',
      'Overtime Pay A/c',
    ],
  },
  {
    subGroupName: 'Staff Benefits',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Staff PF Fund A/c',
      'Staff Health Insurance A/c',
      'Staff Canteen A/c',
    ],
  },
  {
    subGroupName: 'Phone & Internet',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Office Phone Bill A/c',
      'Internet Bill A/c',
      'Courier Charges A/c',
    ],
  },
  {
    subGroupName: 'Computer Expenses',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Tally Software Fee A/c',
      'Website Hosting A/c',
      'Computer Repair A/c',
    ],
  },
  {
    subGroupName: 'Expert & Legal Fees',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Audit Fees A/c',
      'Tax Advice Fees A/c',
      'Lawyer Fees A/c',
    ],
  },
  {
    subGroupName: 'Office Expenses',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Office Stationery A/c',
      'Office Cleaning A/c',
      'Tea & Snacks A/c',
    ],
  },
  {
    subGroupName: 'Local Taxes & Fees',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Property Tax A/c',
      'Shop Licence Fee A/c',
      'Office Prof. Tax A/c',
    ],
  },
  {
    subGroupName: 'Hiring & Training',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Job Ad Fees A/c',
      'Hiring Agency Fees A/c',
      'Staff Training A/c',
    ],
  },
  {
    subGroupName: 'Rent Expenses',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Office Rent A/c',
      'Godown Rent A/c',
      'Shop Rent A/c',
    ],
  },
  {
    subGroupName: 'Ads & Marketing',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Online Ads A/c',
      'Trade Fair Stall A/c',
      'Pamphlet Printing A/c',
    ],
  },
  {
    subGroupName: 'Light & Water Bills',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Electricity Bill A/c',
      'Water Bill A/c',
      'Generator Diesel A/c',
    ],
  },
  {
    subGroupName: 'Other Income',
    primaryGroup: 'Indirect Incomes',
    ledgers: [
      'Bank FD Interest A/c',
      'Discount Received A/c',
      'Cloth Scrap Sale A/c',
    ],
  },
  {
    subGroupName: 'Unpaid Staff Dues',
    primaryGroup: 'Current Liabilities',
    ledgers: [
      'Salary Payable A/c',
      'Bonus Payable A/c',
      'Staff Claims Payable A/c',
    ],
  },
  {
    subGroupName: 'Staff Tax & PF Payable',
    primaryGroup: 'Current Liabilities',
    ledgers: [
      'PF Payable A/c',
      'ESIC Payable A/c',
      'Prof. Tax Payable A/c',
    ],
  },
  {
    subGroupName: 'Tax Payable',
    primaryGroup: 'Current Liabilities',
    ledgers: [
      'Income Tax Due A/c',
      'Future Tax Due A/c',
      'Advance Tax A/c',
    ],
  },
  {
    subGroupName: 'Physical Assets',
    primaryGroup: 'Fixed Assets',
    ledgers: [
      'Office Furniture A/c',
      'Sewing Machines A/c',
      'Computers & Printers A/c',
    ],
  },
  {
    subGroupName: 'Brand & Software',
    primaryGroup: 'Fixed Assets',
    ledgers: [
      'Brand Logo Rights A/c',
      'Accounting Software A/c',
      'Online Store Website A/c',
    ],
  },
  {
    subGroupName: 'Bank Fixed Deposits',
    primaryGroup: 'Investments',
    ledgers: [
      'SBI FD A/c',
      'HDFC FD A/c',
      'ICICI FD A/c',
    ],
  },
  {
    subGroupName: 'Tax Refund Due',
    primaryGroup: 'Current Assets',
    ledgers: [
      'TDS on Contractor A/c',
      'TDS on Fees A/c',
      'TDS on Bank Interest A/c',
    ],
  },
  {
    subGroupName: 'Advance Tax Credit',
    primaryGroup: 'Current Assets',
    ledgers: [
      'Tax on Cloth Buy A/c',
      'Export Tax Credit A/c',
      'Foreign Tax Credit A/c',
    ],
  },
];

const sahyadriGroups: LedgerGroupBlock[] = [
  {
    subGroupName: 'Pune & Mumbai Shops',
    primaryGroup: 'Branch / Divisions',
    ledgers: [
      'Shivaji Nagar Branch A/c',
      'Kothrud Branch A/c',
      'Mumbai Branch A/c',
    ],
  },
  {
    subGroupName: 'Owners Capital',
    primaryGroup: 'Capital Account',
    ledgers: [
      'Rajesh Capital A/c',
      'Snehal Capital A/c',
      'Owner Cash Capital A/c',
    ],
  },
  {
    subGroupName: 'Local Purchases',
    primaryGroup: 'Purchase Accounts',
    ledgers: [
      'Local Goods Buy 18% A/c',
      'Outside State Buy 28% A/c',
      'Kitchen Items Buy A/c',
    ],
  },
  {
    subGroupName: 'Imported Purchases',
    primaryGroup: 'Purchase Accounts',
    ledgers: [
      'Imported TV Buy A/c',
      'Imported Speaker Buy A/c',
      'Import Duty Cost A/c',
    ],
  },
  {
    subGroupName: 'Shop Sales',
    primaryGroup: 'Sales Accounts',
    ledgers: [
      'Shop Sales 18% A/c',
      'Shop Sales 28% A/c',
      'EMI Sales A/c',
    ],
  },
  {
    subGroupName: 'Bulk Office Sales',
    primaryGroup: 'Sales Accounts',
    ledgers: [
      'Office Bulk Sales A/c',
      'Outside State Sales A/c',
      'Hotel Bulk Sales A/c',
    ],
  },
  {
    subGroupName: 'Warranty Income',
    primaryGroup: 'Direct Incomes',
    ledgers: [
      'Extra Warranty Income A/c',
      'AC Service Plan Income A/c',
      'Fitting Charges Income A/c',
    ],
  },
  {
    subGroupName: 'Dealer Bonus Income',
    primaryGroup: 'Indirect Incomes',
    ledgers: [
      'Sales Target Bonus A/c',
      'Festival Offer Income A/c',
      'Cash Discount Income A/c',
    ],
  },
  {
    subGroupName: 'Freight Charges',
    primaryGroup: 'Direct Expenses',
    ledgers: [
      'Transport Freight A/c',
      'Transport Cartage A/c',
      'Goods Transit Insurance A/c',
    ],
  },
  {
    subGroupName: 'Delivery & Fitting',
    primaryGroup: 'Direct Expenses',
    ledgers: [
      'Home Delivery Charges A/c',
      'AC Fitting Charges A/c',
      'TV Fitting Charges A/c',
    ],
  },
  {
    subGroupName: 'Repair Expenses',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Spare Parts Cost A/c',
      'Repair Worker Fees A/c',
      'Warranty Repair Cost A/c',
    ],
  },
  {
    subGroupName: 'Card & UPI Fees',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Card Swipe Fees A/c',
      'UPI Payment Fees A/c',
      'EMI Scheme Charges A/c',
    ],
  },
  {
    subGroupName: 'Credit Customers',
    primaryGroup: 'Sundry Debtors',
    ledgers: [
      'Deccan Grand Hotel A/c',
      'Symbiosis College A/c',
      'Chinchwad Tech Park A/c',
    ],
  },
  {
    subGroupName: 'Product Suppliers',
    primaryGroup: 'Sundry Creditors',
    ledgers: [
      'LG India Supplier A/c',
      'Samsung Supplier A/c',
      'Voltas Supplier A/c',
    ],
  },
  {
    subGroupName: 'Bank OD Loan',
    primaryGroup: 'Bank OD A/c',
    ledgers: [
      'Bank of Maha CC A/c',
      'Axis Bank OD A/c',
      'Kotak Bank OD A/c',
    ],
  },
  {
    subGroupName: 'Goods Stock',
    primaryGroup: 'Stock-in-Hand',
    ledgers: [
      'AC Stock A/c',
      'LED TV Stock A/c',
      'Fridge & Washer Stock A/c',
    ],
  },
];

const ganeshGroups: LedgerGroupBlock[] = [
  {
    subGroupName: 'Saved Profit',
    primaryGroup: 'Reserves & Surplus',
    ledgers: [
      'General Reserve A/c',
      'Machine Reserve A/c',
      'Past Years Profit A/c',
    ],
  },
  {
    subGroupName: 'Bank Term Loans',
    primaryGroup: 'Secured Loans',
    ledgers: [
      'Cold Storage Loan A/c',
      'Machine Loan A/c',
      'Vehicle Loan A/c',
    ],
  },
  {
    subGroupName: 'Partner Loans',
    primaryGroup: 'Unsecured Loans',
    ledgers: [
      'Prakash Patil Loan A/c',
      'Meera Joshi Loan A/c',
      'Short Term Loan A/c',
    ],
  },
  {
    subGroupName: 'Bank Accounts',
    primaryGroup: 'Bank Accounts',
    ledgers: [
      'SBI Current A/c',
      'HDFC Current A/c',
      'ICICI Export A/c',
    ],
  },
  {
    subGroupName: 'Petty Cash',
    primaryGroup: 'Cash-in-Hand',
    ledgers: [
      'Factory Petty Cash A/c',
      'Market Cash Counter A/c',
      'Office Cash A/c',
    ],
  },
  {
    subGroupName: 'Security Deposits',
    primaryGroup: 'Deposits (Asset)',
    ledgers: [
      'MIDC Plot Deposit A/c',
      'Electricity Deposit A/c',
      'Tank Deposit A/c',
    ],
  },
  {
    subGroupName: 'Farmer Advances',
    primaryGroup: 'Loans & Advances (Asset)',
    ledgers: [
      'Onion Farmer Advance A/c',
      'Grape Farmer Advance A/c',
      'Market Agent Advance A/c',
    ],
  },
  {
    subGroupName: 'GST Tax Accounts',
    primaryGroup: 'Duties & Taxes',
    ledgers: [
      'CGST A/c',
      'SGST A/c',
      'IGST A/c',
    ],
  },
  {
    subGroupName: 'Bonus & Gratuity',
    primaryGroup: 'Provisions',
    ledgers: [
      'Staff Gratuity Fund A/c',
      'Diwali Bonus Fund A/c',
      'Leave Pay Fund A/c',
    ],
  },
  {
    subGroupName: 'Startup Costs',
    primaryGroup: 'Misc. Expenses (ASSET)',
    ledgers: [
      'Company Setup Fees A/c',
      'Project Report Cost A/c',
      'Food Licence Setup A/c',
    ],
  },
  {
    subGroupName: 'Pending Clearing',
    primaryGroup: 'Suspense A/c',
    ledgers: [
      'Unknown Bank Receipt A/c',
      'Market Diff. Suspense A/c',
      'Pending Cheque A/c',
    ],
  },
  {
    subGroupName: 'Power & Fuel',
    primaryGroup: 'Direct Expenses',
    ledgers: [
      'Factory Light Bill A/c',
      'Boiler Fuel A/c',
      'Cold Room Light Bill A/c',
    ],
  },
  {
    subGroupName: 'Packing Materials',
    primaryGroup: 'Direct Expenses',
    ledgers: [
      'Food Pouches Buy A/c',
      'Export Boxes Buy A/c',
      'Printed Labels Buy A/c',
    ],
  },
  {
    subGroupName: 'Lab Testing Fees',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Food Lab Testing A/c',
      'Safety Check Fees A/c',
      'ISO Renewal Fees A/c',
    ],
  },
  {
    subGroupName: 'Vehicle Insurance',
    primaryGroup: 'Indirect Expenses',
    ledgers: [
      'Delivery Van Insurance A/c',
      'Stock Fire Insurance A/c',
      'Export Goods Insurance A/c',
    ],
  },
  {
    subGroupName: 'Scrap Sale Income',
    primaryGroup: 'Indirect Incomes',
    ledgers: [
      'Husk Scrap Sale A/c',
      'Cardboard Scrap Sale A/c',
      'Empty Drums Sale A/c',
    ],
  },
];

const [jmdCo, sahyadriCo, ganeshCo] = SESSION_FIVE_ASSIGNMENTS;

export const SESSION_SIX_ASSIGNMENTS: LedgerAssignment[] = [
  {
    id: 'assign-6-2-jmd',
    slug: 'jmd-textiles-ledgers',
    code: '6.2.1',
    companyId: jmdCo.id,
    title: 'JMD Textiles India Pvt Ltd',
    industry: jmdCo.industry,
    company: jmdCo.company,
    groups: jmdGroups,
    ledgers: flattenLedgers('jmd', jmdGroups),
  },
  {
    id: 'assign-6-2-sahyadri',
    slug: 'sahyadri-electronics-ledgers',
    code: '6.2.2',
    companyId: sahyadriCo.id,
    title: 'Sahyadri Electronics & Appliances Pvt Ltd',
    industry: sahyadriCo.industry,
    company: sahyadriCo.company,
    groups: sahyadriGroups,
    ledgers: flattenLedgers('sah', sahyadriGroups),
  },
  {
    id: 'assign-6-2-ganesh',
    slug: 'shree-ganesh-agro-ledgers',
    code: '6.2.3',
    companyId: ganeshCo.id,
    title: 'Shree Ganesh Agro Foods LLP',
    industry: ganeshCo.industry,
    company: ganeshCo.company,
    groups: ganeshGroups,
    ledgers: flattenLedgers('gan', ganeshGroups),
  },
];

export const TOTAL_SESSION_SIX_LEDGERS = SESSION_SIX_ASSIGNMENTS.reduce(
  (sum, a) => sum + a.ledgers.length,
  0,
);
