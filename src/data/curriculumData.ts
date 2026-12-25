import rawDataset from './curriculumDataset.json';

/* ============================================================================
 * Topic 2: "What is an Account?" Types
 * ========================================================================== */
export type AccountQuizPart = 'A' | 'B';

export interface QuizOption {
  key: string; // 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
  label: string;
}

export interface AccountMCQ {
  id: string;
  part: AccountQuizPart;
  num: number;
  question: string;
  transactionText: string;
  targetCount: number;
  targetCountText: string;
  options: QuizOption[];
  correctKeys: string[];
  explanation: string;
  keyTakeaway?: string;
}

export interface AccountNotesData {
  title: string;
  subtitle: string;
  definition: string;
  formula: string;
  itShows: {
    label: string;
    desc: string;
    icon: string;
  }[];
  whyCreateAccounts: {
    intro: string;
    categories: {
      name: string;
      items: string;
      icon: string;
    }[];
    theProblemWithoutAccounts: string;
    questionsWeCannotAnswer: string[];
    conclusion: string;
  };
  examples: {
    title: string;
    transaction: string;
    involvedCount: number;
    accounts: {
      name: string;
      type: string;
      reason: string;
    }[];
  }[];
  superShortUnderstanding: {
    action: string;
    rule: string;
    icon: string;
  }[];
  goldenRuleNote: string;
  oneLineMemoryTrick: string;
  slideshowSummary: string[];
  quickReferenceTable: {
    situation: string;
    accountsCreated: string;
  }[];
  classificationTable: {
    category: string;
    realWorldExamples: string;
    accountsToCreate: string;
  }[];
}

/* ============================================================================
 * Topic 3: "Types of Accounts & Golden Rules" Types
 * ========================================================================== */
export type AccountType = 'Personal' | 'Real' | 'Nominal';

export interface LedgerClassification {
  ledgerName: string;
  correctType: AccountType;
  reason: string;
}

export interface TypesMCQ {
  id: string;
  num: number;
  transactionText: string;
  ledger1: LedgerClassification;
  ledger2: LedgerClassification;
  explanation: string;
  goldenRuleTip?: string;
}

export interface GoldenRuleBlock {
  rule: string;
  detail1: string;
  detail2: string;
}

export interface WorkedTypeExample {
  title: string;
  explanation: string;
  entry: string;
}

export interface TypesNotesData {
  title: string;
  subtitle: string;
  section1: {
    heading: string;
    intro: string;
    table: {
      type: string;
      relatesTo: string;
    }[];
  };
  section2: {
    heading: string;
    meaning: string;
    subtypes: {
      title: string;
      desc: string;
      examples: string[];
      note?: string;
    }[];
    goldenRule: GoldenRuleBlock;
    examples: WorkedTypeExample[];
  };
  section3: {
    heading: string;
    meaning: string;
    types: {
      title: string;
      items: string[];
    }[];
    goldenRule: GoldenRuleBlock;
    examples: WorkedTypeExample[];
  };
  section4: {
    heading: string;
    meaning: string;
    categories: {
      title: string;
      items: string[];
    }[];
    goldenRule: GoldenRuleBlock;
    examples: WorkedTypeExample[];
  };
  section5: {
    heading: string;
    table: {
      type: string;
      relatesTo: string;
      examples: string;
      goldenRule: string;
    }[];
  };
  section6: {
    heading: string;
    intro: string;
    table: {
      account: string;
      classification: AccountType;
      reason: string;
    }[];
  };
  goldenRulesSummary: {
    type: AccountType;
    rule: string;
  }[];
}

/* ============================================================================
 * Topic 4: "Journal Entry Practice" Types
 * ========================================================================== */
export type JournalDirection = 'Dr' | 'Cr';
export type SolverMode = 'practice' | 'test';

export interface JournalTransaction {
  id: number;
  category: string;
  categoryMarathi: string;
  categoryHindi?: string;
  text: string;
  textMarathi: string;
  textHindi?: string;
  hint: string;
  hintMarathi: string;
  hintHindi?: string;
  correctLedgers: string[];
  options: string[];
  classifications: Record<string, AccountType>;
  directions: Record<string, JournalDirection>;
  explanation: string;
  explanationMarathi: string;
  explanationHindi?: string;
  ledgerAmounts: Record<string, string>;
}

export interface ExampleMeta {
  titleEn: string;
  titleMr: string;
  titleHi: string;
  topicEn: string;
  topicMr: string;
  topicHi: string;
  txCount: number;
  difficultyEn: 'Beginner' | 'Intermediate' | 'Advanced';
  difficultyMr: string;
  difficultyHi: string;
}

export interface CurriculumDataset {
  schemaVersion: string;
  courseName: string;
  modules: {
    whatIsAccount: {
      notes: AccountNotesData;
      partAQuizzes: AccountMCQ[];
      partBQuizzes: AccountMCQ[];
    };
    typesOfAccounts: {
      notes: TypesNotesData;
      quizzes: TypesMCQ[];
    };
    journalEntryPractice: {
      casesMeta: Record<string, ExampleMeta>;
      casesData: Record<string, JournalTransaction[]>;
      ledgerTypesDictionary: Record<string, AccountType>;
    };
  };
}

const dataset = rawDataset as unknown as CurriculumDataset;

export const ACCOUNT_NOTES_DATA: AccountNotesData = dataset.modules.whatIsAccount.notes;
export const ACCOUNT_PART_A_MCQS: AccountMCQ[] = dataset.modules.whatIsAccount.partAQuizzes;
export const ACCOUNT_PART_B_MCQS: AccountMCQ[] = dataset.modules.whatIsAccount.partBQuizzes;

export const TYPES_NOTES_DATA: TypesNotesData = dataset.modules.typesOfAccounts.notes;
export const TYPES_QUIZZES: TypesMCQ[] = dataset.modules.typesOfAccounts.quizzes;

export const JOURNAL_CASES_META: Record<string, ExampleMeta> =
  dataset.modules.journalEntryPractice.casesMeta;
export const JOURNAL_CASES_DATA: Record<string, JournalTransaction[]> =
  dataset.modules.journalEntryPractice.casesData;
export const JOURNAL_CASE_KEYS: string[] = Object.keys(JOURNAL_CASES_META);
export const LEDGER_TYPES_DICTIONARY: Record<string, AccountType> =
  dataset.modules.journalEntryPractice.ledgerTypesDictionary;

export const GOLDEN_RULE_BY_TYPE: Record<AccountType, string> = {
  Personal: 'Debit the receiver, Credit the giver',
  Real: 'Debit what comes in, Credit what goes out',
  Nominal: 'Debit all expenses & losses, Credit all incomes & gains',
};
