import { useEffect, useRef } from 'react';
import type { TopicSubItem } from '../../data/topicsData';
import type { FontScaleKey } from '../../utils/viewerState';
import { AccountNotesView } from '../modules/AccountNotesView';
import { AccountQuizStudio } from '../modules/AccountQuizStudio';
import { JournalEntryStudio } from '../modules/JournalEntryStudio';
import { SessionFiveNotesDeck } from '../modules/SessionFiveNotesDeck';
import { SessionFiveQuizStudio } from '../modules/SessionFiveQuizStudio';
import { SessionOneNotesDeck } from '../modules/SessionOneNotesDeck';
import { SessionOneQuizStudio } from '../modules/SessionOneQuizStudio';
import { SessionSevenNotesDeck } from '../modules/SessionSevenNotesDeck';
import { SessionSevenQuizStudio } from '../modules/SessionSevenQuizStudio';
import { SessionSixNotesDeck } from '../modules/SessionSixNotesDeck';
import { TypesNotesView } from '../modules/TypesNotesView';
import { TypesQuizStudio } from '../modules/TypesQuizStudio';
import type { QuizHeaderMode } from '../modules/MacQuizShell';

interface CourseContentViewerProps {
  sessionNumber: string;
  topicTitle: string;
  subItem: TopicSubItem;
  fontScale: FontScaleKey;
  selectedLanguage: string;
  quizMode: QuizHeaderMode;
  slideshowTrigger: number;
  onSelectLanguage: (code: string) => void;
  onQuizModeChange: (mode: QuizHeaderMode) => void;
}

export const COURSE_SLIDE_DECK_TYPES = new Set([
  'notes',
  'account-notes',
  'types-notes',
  'groups-notes',
  'ledger-notes',
  'voucher-notes',
]);

export const COURSE_QUIZ_TYPES = new Set([
  'session1-quiz',
  'account-quiz',
  'types-quiz',
  'journal-studio',
  'groups-quiz',
  'voucher-quiz',
]);

export function CourseContentViewer({
  sessionNumber,
  topicTitle,
  subItem,
  fontScale,
  selectedLanguage,
  quizMode,
  slideshowTrigger,
  onSelectLanguage,
  onQuizModeChange,
}: CourseContentViewerProps) {
  const quizScrollRef = useRef<HTMLDivElement>(null);
  const isSlideDeck = COURSE_SLIDE_DECK_TYPES.has(subItem.type);

  useEffect(() => {
    if (quizScrollRef.current) {
      quizScrollRef.current.scrollTop = 0;
    }
  }, [subItem.id]);

  const deckProps = {
    deckId: subItem.id,
    sessionNumber,
    subItemCode: subItem.code,
    subItemTitle: subItem.title,
    topicTitle,
    fontScale,
    selectedLanguage,
    onSelectLanguage,
    slideshowTrigger,
  };

  const renderActivity = () => {
    switch (subItem.type) {
      case 'notes':
        return <SessionOneNotesDeck {...deckProps} />;
      case 'session1-quiz':
        return (
          <SessionOneQuizStudio
            fontScale={fontScale}
            selectedLanguage={selectedLanguage}
            mode={quizMode}
            onModeChange={onQuizModeChange}
          />
        );
      case 'account-notes':
        return <AccountNotesView {...deckProps} />;
      case 'account-quiz':
        return (
          <AccountQuizStudio
            fontScale={fontScale}
            selectedLanguage={selectedLanguage}
            mode={quizMode}
            onModeChange={onQuizModeChange}
          />
        );
      case 'types-notes':
        return <TypesNotesView {...deckProps} />;
      case 'types-quiz':
        return (
          <TypesQuizStudio
            fontScale={fontScale}
            selectedLanguage={selectedLanguage}
            mode={quizMode}
            onModeChange={onQuizModeChange}
          />
        );
      case 'journal-studio':
        return (
          <JournalEntryStudio
            fontScale={fontScale}
            selectedLanguage={selectedLanguage}
            mode={quizMode}
          />
        );
      case 'groups-notes':
        return <SessionFiveNotesDeck {...deckProps} />;
      case 'groups-quiz':
        return (
          <SessionFiveQuizStudio
            fontScale={fontScale}
            selectedLanguage={selectedLanguage}
            mode={quizMode}
            onModeChange={onQuizModeChange}
          />
        );
      case 'ledger-notes':
        return <SessionSixNotesDeck {...deckProps} />;
      case 'voucher-notes':
        return <SessionSevenNotesDeck {...deckProps} />;
      case 'voucher-quiz':
        return (
          <SessionSevenQuizStudio
            fontScale={fontScale}
            selectedLanguage={selectedLanguage}
            mode={quizMode}
            onModeChange={onQuizModeChange}
          />
        );
      default:
        return null;
    }
  };

  if (isSlideDeck) {
    return (
      <div className="h-full w-full overflow-hidden mac-print-expand">
        {renderActivity()}
      </div>
    );
  }

  return (
    <div
      ref={quizScrollRef}
      className="print-full h-full w-full overflow-y-auto mac-scroll mac-quiz-backdrop px-4 sm:px-6 lg:px-8 py-3 sm:py-4"
    >
      {renderActivity()}
    </div>
  );
}
