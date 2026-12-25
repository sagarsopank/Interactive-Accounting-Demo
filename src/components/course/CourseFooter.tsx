import { CheckCircle2 } from 'lucide-react';

interface CourseFooterProps {
  currentIndex: number;
  total: number;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

export function CourseFooter({
  currentIndex,
  total,
  isCompleted,
  onToggleComplete,
}: CourseFooterProps) {
  return (
    <footer className="no-print h-14 shrink-0 bg-white border-t border-slate-200/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      <p className="text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
        Lesson {currentIndex + 1} of {total}
      </p>
      <button
        type="button"
        onClick={onToggleComplete}
        className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
          isCompleted
            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
            : 'bg-white border-[#0A2242] text-[#0A2242] hover:bg-[#F4F7FC]'
        }`}
      >
        <CheckCircle2
          className={`w-4 h-4 shrink-0 ${
            isCompleted ? 'text-emerald-600' : 'text-[#0A2242]/70'
          }`}
        />
        <span>{isCompleted ? 'Completed' : 'Mark complete'}</span>
      </button>
    </footer>
  );
}
