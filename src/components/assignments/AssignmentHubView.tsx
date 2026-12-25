import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  RotateCcw,
  Table2,
} from 'lucide-react';
import type {
  AssignmentKind,
  AssignmentProgressState,
} from '../../types/assignments';
import {
  SESSION_FIVE_ASSIGNMENTS,
  TOTAL_SESSION_FIVE_GROUPS,
} from '../../data/sessionFiveAssignmentData';
import {
  SESSION_SIX_ASSIGNMENTS,
  TOTAL_SESSION_SIX_LEDGERS,
} from '../../data/sessionSixAssignmentData';
import {
  SESSION_SEVEN_EXAMPLES,
  TOTAL_SESSION_SEVEN_TRANSACTIONS,
} from '../../data/sessionSevenExamplesData';
import {
  formatInr,
  getGroupAssignmentStats,
  getLedgerAssignmentStats,
  getVoucherCaseStats,
} from '../../utils/assignmentsEngine';
import { getVoucherLedgerCreationStats } from '../../utils/assignmentWalkthrough';
import { EXAM_TOPIC_ID } from '../../utils/voucherExam';

interface AssignmentHubViewProps {
  kind: AssignmentKind;
  progress: AssignmentProgressState;
  onLaunchLab: (kind: AssignmentKind, assignmentId: string) => void;
}

export const AssignmentHubView: React.FC<AssignmentHubViewProps> = ({
  kind,
  progress,
  onLaunchLab,
}) => {
  const [expandedRefId, setExpandedRefId] = useState<string | null>(null);

  const summary = useMemo(() => {
    if (kind === 'groups') {
      const done = SESSION_FIVE_ASSIGNMENTS.reduce(
        (s, a) => s + getGroupAssignmentStats(a, progress).completed,
        0,
      );
      const companiesDone = SESSION_FIVE_ASSIGNMENTS.filter((a) =>
        getGroupAssignmentStats(a, progress).isComplete,
      ).length;
      return {
        heading: 'Accounting Groups — Practical Assignments (5.3)',
        subtitle:
          'Create each company in TallyPrime and configure all listed Accounting Sub-Groups under their exact Primary Groups.',
        metric: `${done} of ${TOTAL_SESSION_FIVE_GROUPS} sub-groups · ${companiesDone}/3 companies complete`,
      };
    }
    if (kind === 'ledgers') {
      const done = SESSION_SIX_ASSIGNMENTS.reduce(
        (s, a) => s + getLedgerAssignmentStats(a, progress).completed,
        0,
      );
      const companiesDone = SESSION_SIX_ASSIGNMENTS.filter((a) =>
        getLedgerAssignmentStats(a, progress).isComplete,
      ).length;
      return {
        heading: 'Ledger Creation — Practical Assignments (6.2)',
        subtitle:
          'Open each Session 05 company and create all 3 ledgers under every pre-seeded Accounting Sub-Group.',
        metric: `${done} of ${TOTAL_SESSION_SIX_LEDGERS} ledgers · ${companiesDone}/3 companies complete`,
      };
    }
    const done = SESSION_SEVEN_EXAMPLES.reduce(
      (s, c) => s + getVoucherCaseStats(c, progress).completed,
      0,
    );
    const casesDone = SESSION_SEVEN_EXAMPLES.filter((c) =>
      getVoucherCaseStats(c, progress).isComplete,
    ).length;
    return {
      heading: 'Voucher Types — 7 Practical Example Cases (7.3)',
      subtitle:
        'Record all 92 transactions across Contra, Payment, Receipt, Journal, Sales, Purchase, Debit Note (Alt+F5), Credit Note (Alt+F6), F2 dates, and Bill-wise allocations.',
      metric: `${done} of ${TOTAL_SESSION_SEVEN_TRANSACTIONS} transactions · ${casesDone}/7 cases complete`,
    };
  }, [kind, progress]);

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0B2342]">
          {summary.heading}
        </h2>
        <p className="text-sm text-[#475569] mt-1 max-w-[780px] leading-relaxed">
          {summary.subtitle}
        </p>
        <p className="text-xs font-mono font-semibold text-[#0969E8] tabular-nums mt-2">
          {summary.metric}
        </p>
      </div>

      {/* Assignment Cards */}
      <div className="space-y-4">
        {kind === 'groups' &&
          SESSION_FIVE_ASSIGNMENTS.map((a) => {
            const st = getGroupAssignmentStats(a, progress);
            const isRefOpen = expandedRefId === a.id;
            return (
              <div
                key={a.id}
                className="border border-slate-200 rounded-xl bg-white overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                      <span className="font-mono font-semibold text-[#0969E8]">{a.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{a.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">FY {a.company.financialYear}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {a.subGroups.length} sub-groups
                      </span>
                    </div>
                    <h3 className="font-display text-[17px] font-extrabold text-[#0B2342]">
                      {a.title}
                    </h3>
                    <div className="flex items-center gap-3 pt-1">
                      <div className="w-40 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0969E8] rounded-full transition-all"
                          style={{ width: `${st.percent}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#475569]">
                        {st.completed}/{st.total} groups
                        {st.companyDone ? ' · Company ready' : ' · Company pending'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedRefId(isRefOpen ? null : a.id)}
                      className="h-[36px] px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B2342] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Table2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span>Reference</span>
                      {isRefOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchLab('groups', a.id)}
                      className="h-[36px] px-4 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {st.isComplete ? (
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      )}
                      <span>
                        {st.isComplete ? 'Review Lab' : st.completed > 0 || st.companyDone ? 'Resume Lab' : 'Start Lab'}
                      </span>
                    </button>
                  </div>
                </div>

                {isRefOpen && (
                  <div className="border-t border-slate-200 bg-slate-50 p-4 overflow-x-auto">
                    <div className="text-xs text-[#334155] mb-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
                      <div>
                        <strong>Address:</strong> {a.company.address}
                      </div>
                      <div>
                        <strong>Contact:</strong> {a.company.contact} ·{' '}
                        <span className="font-mono">{a.company.email}</span>
                      </div>
                    </div>
                    <table className="w-full text-left text-xs border border-slate-200 bg-white">
                      <thead className="bg-slate-100 text-[#0B2342]">
                        <tr>
                          <th className="py-2 px-3 w-12">#</th>
                          <th className="py-2 px-3">Sub-Group</th>
                          <th className="py-2 px-3">Under Primary Group</th>
                          <th className="py-2 px-3 w-24">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {a.subGroups.map((g) => {
                          const done = Boolean(progress.groupsDone[a.id]?.[g.id]);
                          return (
                            <tr key={g.id}>
                              <td className="py-1.5 px-3 font-mono tabular-nums text-slate-500">
                                {g.order}
                              </td>
                              <td className="py-1.5 px-3 font-semibold text-[#0B2342]">
                                {g.subGroupName}
                              </td>
                              <td className="py-1.5 px-3 text-[#475569]">{g.primaryGroup}</td>
                              <td className="py-1.5 px-3">
                                {done ? (
                                  <span className="inline-flex items-center gap-1 text-[#19A875] font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    Done
                                  </span>
                                ) : (
                                  <span className="text-slate-400">Pending</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}

        {kind === 'ledgers' &&
          SESSION_SIX_ASSIGNMENTS.map((a) => {
            const st = getLedgerAssignmentStats(a, progress);
            const isRefOpen = expandedRefId === a.id;
            return (
              <div
                key={a.id}
                className="border border-slate-200 rounded-xl bg-white overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                      <span className="font-mono font-semibold text-[#0969E8]">{a.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">FY {a.company.financialYear}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {a.groups.length} sub-groups × 3 = {a.ledgers.length} ledgers
                      </span>
                    </div>
                    <h3 className="font-display text-[17px] font-extrabold text-[#0B2342]">
                      {a.title}
                    </h3>
                    <div className="flex items-center gap-3 pt-1">
                      <div className="w-40 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#19A875] rounded-full transition-all"
                          style={{ width: `${st.percent}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#475569]">
                        {st.completed}/{st.total} ledgers
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedRefId(isRefOpen ? null : a.id)}
                      className="h-[36px] px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B2342] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Table2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span>Reference</span>
                      {isRefOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchLab('ledgers', a.id)}
                      className="h-[36px] px-4 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {st.isComplete ? (
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      )}
                      <span>
                        {st.isComplete ? 'Review Lab' : st.completed > 0 ? 'Resume Lab' : 'Start Lab'}
                      </span>
                    </button>
                  </div>
                </div>

                {isRefOpen && (
                  <div className="border-t border-slate-200 bg-slate-50 p-4 overflow-x-auto">
                    <table className="w-full text-left text-xs border border-slate-200 bg-white">
                      <thead className="bg-slate-100 text-[#0B2342]">
                        <tr>
                          <th className="py-2 px-3 w-10">#</th>
                          <th className="py-2 px-3">Sub-Group (Primary Group)</th>
                          <th className="py-2 px-3">3 Ledgers to Create</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {a.groups.map((grp, idx) => (
                          <tr key={grp.subGroupName}>
                            <td className="py-1.5 px-3 font-mono tabular-nums text-slate-500">
                              {idx + 1}
                            </td>
                            <td className="py-1.5 px-3 font-semibold text-[#0B2342]">
                              {grp.subGroupName}{' '}
                              <span className="font-normal text-[#64748B]">
                                ({grp.primaryGroup})
                              </span>
                            </td>
                            <td className="py-1.5 px-3 text-[#334155]">
                              {grp.ledgers.join(' · ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}

        {kind === 'vouchers' && (
          <div className="border border-slate-200 rounded-xl bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                <span className="font-mono font-semibold text-[#0969E8]">EXAM</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">50 Marks</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">50 Min</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#059669]">Pass 30/50</span>
              </div>
              <h3 className="font-display text-[17px] font-extrabold text-[#0B2342]">
                Module 4 Practical Exam
              </h3>
              <p className="text-xs text-[#64748B] max-w-[660px]">
                Company Creation (5 Marks) → Gateway of Tally Ledgers-first (15 Marks) → 14 random Vouchers (30 Marks). 3 wrong clicks unlock 1 hint.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLaunchLab('voucher-exam', EXAM_TOPIC_ID)}
              className="h-[36px] px-4 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Start Practical Exam</span>
            </button>
          </div>
        )}

        {kind === 'vouchers' &&
          SESSION_SEVEN_EXAMPLES.map((c) => {
            const st = getVoucherCaseStats(c, progress);
            const lSt = getVoucherLedgerCreationStats(c, progress);
            const totalSteps = 1 + lSt.total + st.total;
            const doneSteps = (lSt.companyDone ? 1 : 0) + lSt.completed + st.completed;
            const combinedPct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
            const hasStarted = lSt.companyDone || lSt.completed > 0 || st.completed > 0;
            const isRefOpen = expandedRefId === c.id;
            return (
              <div
                key={c.id}
                className="border border-slate-200 rounded-xl bg-white overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                      <span className="font-mono font-semibold text-[#0969E8]">{c.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#334155]">{c.companyName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {lSt.total} ledgers + {c.transactions.length} transactions
                      </span>
                      {c.hasDates && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>F2 Dates &amp; Bill Refs</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-[17px] font-extrabold text-[#0B2342]">
                      {c.title}
                    </h3>
                    <p className="text-xs text-[#64748B] max-w-[660px]">{c.focus}</p>
                    <div className="flex items-center gap-3 pt-1">
                      <div className="w-40 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0969E8] rounded-full transition-all"
                          style={{ width: `${combinedPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#475569]">
                        {lSt.companyDone ? 'Co ✓' : 'Co 0/1'} · {lSt.completed}/{lSt.total} ledgers · {st.completed}/{st.total} entries
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedRefId(isRefOpen ? null : c.id)}
                      className="h-[36px] px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B2342] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Table2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span>Reference</span>
                      {isRefOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchLab('vouchers', c.id)}
                      className="h-[36px] px-4 rounded-lg bg-[#0969E8] hover:bg-[#0756C2] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {st.isComplete ? (
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      )}
                      <span>
                        {st.isComplete && lSt.allDone && lSt.companyDone
                          ? 'Review Lab'
                          : hasStarted
                            ? 'Resume Lab'
                            : 'Start Lab'}
                      </span>
                    </button>
                  </div>
                </div>

                {isRefOpen && (
                  <div className="border-t border-slate-200 bg-slate-50 p-4 overflow-x-auto">
                    <table className="w-full text-left text-xs border border-slate-200 bg-white">
                      <thead className="bg-slate-100 text-[#0B2342]">
                        <tr>
                          <th className="py-2 px-2.5 w-10">#</th>
                          {c.hasDates && <th className="py-2 px-2.5">Date</th>}
                          {c.hasBillRefs && <th className="py-2 px-2.5">Bill Ref</th>}
                          <th className="py-2 px-2.5">Transaction</th>
                          <th className="py-2 px-2.5">Voucher</th>
                          <th className="py-2 px-2.5">Debit (Dr)</th>
                          <th className="py-2 px-2.5">Credit (Cr)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {c.transactions.map((tx) => (
                          <tr key={tx.id}>
                            <td className="py-1.5 px-2.5 font-mono text-slate-500">
                              {tx.refLabel}
                            </td>
                            {c.hasDates && (
                              <td className="py-1.5 px-2.5 font-mono whitespace-nowrap">
                                {tx.date ?? '—'}
                              </td>
                            )}
                            {c.hasBillRefs && (
                              <td className="py-1.5 px-2.5 font-mono whitespace-nowrap">
                                {tx.billRef ? `${tx.billRefType}: ${tx.billRef}` : '—'}
                              </td>
                            )}
                            <td className="py-1.5 px-2.5 text-[#0B2342] font-medium">
                              {tx.description}
                            </td>
                            <td className="py-1.5 px-2.5 whitespace-nowrap">
                              {tx.voucherType}{' '}
                              <span className="font-mono text-[#0969E8]">({tx.shortcut})</span>
                            </td>
                            <td className="py-1.5 px-2.5 font-mono text-[11px]">
                              {tx.debitLines
                                .map((d) => `${d.ledger} ₹${formatInr(d.amount)}`)
                                .join('; ')}
                            </td>
                            <td className="py-1.5 px-2.5 font-mono text-[11px]">
                              {tx.creditLines
                                .map((cr) => `${cr.ledger} ₹${formatInr(cr.amount)}`)
                                .join('; ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
};
