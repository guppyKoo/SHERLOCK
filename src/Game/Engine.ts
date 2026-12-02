import { EVIDENCE, EVIDENCE_BY_ID } from '../Content/Evidence.ts';
import { DEDUCTIONS } from '../Content/Story.ts';
import { STATEMENT_BY_ID, TOPIC_BY_ID } from '../Content/Topics.ts';
import { isMet } from './Conditions.ts';
import {
  autoGrantable,
  canAdvance,
  canSubmit,
  isReportOpen,
  isStatementVisible,
  judgeDeduction,
  judgeEnding,
  judgePresentation,
  pendingAt,
} from './Selectors.ts';
import type {
  CeoMeeting,
  EvidenceId,
  GameState,
  PersonId,
  ReportChoice,
  ReportItemId,
} from './Types.ts';

export const NAME_MAX_LENGTH = 12;

export function normalizeName(raw: string): string {
  return raw.trim().slice(0, NAME_MAX_LENGTH);
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

/** 조건이 채워진 면담 보상과 시작 증거를 더 받을 것이 없을 때까지 지급한다 */
function settle(state: GameState): GameState {
  const granted = autoGrantable(state);
  if (granted.length === 0) return state;
  return settle({ ...state, ownedEvidence: unique([...state.ownedEvidence, ...granted]) });
}

export function newGame(rawName: string): GameState {
  const playerName = normalizeName(rawName);
  if (playerName.length === 0) throw new Error('이름을 적어야 기록을 시작할 수 있습니다.');
  return settle({
    version: 1,
    playerName,
    chapter: 1,
    introShown: 0,
    ownedEvidence: [],
    viewedEvidence: [],
    heardTopics: [],
    presentations: [],
    solvedDeductions: [],
    ceoMeeting: 'none',
    report: {
      items: { R1: 'withheld', R2: 'withheld', R3: 'withheld', R4: 'withheld', R5: 'withheld', R6: 'withheld' },
      accused: null,
      submitted: false,
    },
    ending: null,
    seenEndings: [],
  });
}

export function markIntroShown(state: GameState): GameState {
  return { ...state, introShown: Math.max(state.introShown, state.chapter) };
}

export function visitPlace(state: GameState, placeId: string): GameState {
  const pending = pendingAt(state, placeId);
  if (pending.length === 0) return state;
  // 방금 받은 증거가 같은 장소의 다음 증거를 열 수 있으므로 더 없을 때까지 받는다
  return visitPlace(
    settle({ ...state, ownedEvidence: unique([...state.ownedEvidence, ...pending]) }),
    placeId,
  );
}

export function viewEvidence(state: GameState, evidenceId: EvidenceId): GameState {
  if (!state.ownedEvidence.includes(evidenceId) || state.viewedEvidence.includes(evidenceId)) {
    return state;
  }
  return settle({ ...state, viewedEvidence: [...state.viewedEvidence, evidenceId] });
}

export function askTopic(state: GameState, topicId: string): GameState {
  const topic = TOPIC_BY_ID[topicId];
  if (!topic || !isMet(topic.when, state) || state.heardTopics.includes(topicId)) return state;
  return settle({ ...state, heardTopics: [...state.heardTopics, topicId] });
}

/** 유효한 제시만 이력에 남긴다. 빗나간 제시는 상태를 바꾸지 않는다. */
export function presentEvidence(
  state: GameState,
  statementId: string,
  evidenceId: EvidenceId,
): GameState {
  const found = STATEMENT_BY_ID[statementId];
  if (!found || !EVIDENCE_BY_ID[evidenceId]) return state;
  if (!state.ownedEvidence.includes(evidenceId)) return state;
  if (!isStatementVisible(state, found.topic, found.statement)) return state;
  if (judgePresentation(state, statementId, evidenceId).kind !== 'hit') return state;
  const already = state.presentations.some(
    (item) => item.statement === statementId && item.evidence === evidenceId,
  );
  if (already) return state;
  return settle({
    ...state,
    presentations: [...state.presentations, { statement: statementId, evidence: evidenceId }],
  });
}

export function solveDeduction(
  state: GameState,
  deductionId: string,
  picked: EvidenceId[],
): GameState {
  const deduction = DEDUCTIONS.find((item) => item.id === deductionId);
  if (!deduction || state.chapter < deduction.chapter) return state;
  if (state.solvedDeductions.includes(deductionId)) return state;
  if (!picked.every((id) => state.ownedEvidence.includes(id))) return state;
  if (!judgeDeduction(deductionId, picked).correct) return state;
  return settle({ ...state, solvedDeductions: [...state.solvedDeductions, deductionId] });
}

export function advanceChapter(state: GameState): GameState {
  if (!canAdvance(state)) return state;
  return settle({ ...state, chapter: state.chapter + 1 });
}

function finish(state: GameState): GameState {
  const ending = judgeEnding(state);
  return { ...state, ending, seenEndings: unique([...state.seenEndings, ending]) };
}

export function answerCeo(state: GameState, decision: Exclude<CeoMeeting, 'none'>): GameState {
  if (state.ceoMeeting !== 'none' || !state.heardTopics.includes('TS-0')) return state;
  const next = { ...state, ceoMeeting: decision };
  return decision === 'accepted' ? finish(next) : next;
}

export function setReportItem(
  state: GameState,
  itemId: ReportItemId,
  choice: ReportChoice,
): GameState {
  if (!isReportOpen(state)) return state;
  return {
    ...state,
    report: { ...state.report, items: { ...state.report.items, [itemId]: choice } },
  };
}

export function setAccused(state: GameState, personId: PersonId | null): GameState {
  if (!isReportOpen(state)) return state;
  return { ...state, report: { ...state.report, accused: personId } };
}

export function submitReport(state: GameState): GameState {
  if (!canSubmit(state)) return state;
  return finish({ ...state, report: { ...state.report, submitted: true } });
}

/** 엔딩을 본 뒤 보고서(또는 대표의 제안) 직전으로 돌아간다 */
export function reopenReport(state: GameState): GameState {
  if (state.ending === null) return state;
  return {
    ...state,
    ending: null,
    ceoMeeting: state.ceoMeeting === 'accepted' ? 'none' : state.ceoMeeting,
    report: { ...state.report, accused: null, submitted: false },
  };
}

export const ALL_EVIDENCE_IDS: EvidenceId[] = EVIDENCE.map((item) => item.id);
