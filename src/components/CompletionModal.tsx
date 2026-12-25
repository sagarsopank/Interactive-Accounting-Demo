import React from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { DemoTopic } from '../types/demo';

interface CompletionModalProps {
  topic: DemoTopic;
  nextTopic: DemoTopic | null;
  onReplay: () => void;
  onNextTopic: (topicId: string) => void;
  onBackToTopics: () => void;
}

export const CompletionModal: React.FC<CompletionModalProps> = ({
  topic,
  nextTopic,
  onReplay,
  onNextTopic,
  onBackToTopics,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${topic.title} completed`}
      className="absolute inset-0 z-40 bg-black/35 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[420px] bg-white rounded-[8px] border border-[#d1d1d1] overflow-hidden fluent-dialog">
        <div className="px-5 py-4">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="w-5 h-5 text-[#107c10] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-[#107c10] mb-0.5">
                Lesson Completed
              </p>
              <h2 className="text-[15.5px] font-semibold text-[#1a1a1a] leading-snug">
                {topic.title}
              </h2>
              <p className="text-[12.5px] text-[#5c5c5c] mt-1.5 leading-relaxed tabular-nums">
                You completed all {topic.steps.length} interactive steps.
                {nextTopic ? ` Next up: ${nextTopic.title}.` : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 bg-[#f3f3f3] border-t border-[#e5e5e5] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onReplay}
            className="fluent-btn-secondary h-[30px] px-3.5 rounded-[4px] inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Replay
          </button>

          {nextTopic ? (
            <button
              type="button"
              onClick={() => onNextTopic(nextTopic.id)}
              className="fluent-btn-primary h-[30px] px-4 rounded-[4px] text-[12.5px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Next Lesson
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToTopics}
              className="fluent-btn-primary h-[30px] px-4 rounded-[4px] text-[12.5px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Back to Topics
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
