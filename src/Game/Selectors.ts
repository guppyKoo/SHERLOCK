import { EVIDENCE, EVIDENCE_BY_ID } from '../Content/Evidence.ts';
import type {
  Chapter,
  Deduction,
  Person,
  Place,
  PlaceEntry,
  ReportItem,
  Statement,
  Topic,
} from '../Content/Model.ts';
import { LAWYER_FALLBACK, PEOPLE, PERSON_BY_ID } from '../Content/People.ts';
import { PLACES, PLACE_ENTRIES } from '../Content/Places.ts';
import { CHAPTERS, DEDUCTIONS, DEDUCTION_HINTS, REPORT_ITEMS } from '../Content/Story.ts';
import { LAWYER_TRIGGER, STATEMENT_BY_ID, TOPICS } from '../Content/Topics.ts';
import { isMet } from './Conditions.ts';
import type { EndingId, EvidenceId, GameState, ReportItemId } from './Types.ts';
import { DEDUCTION_SIZE, LAST_CHAPTER } from './Types.ts';

export function chapterOf(state: GameState): Chapter {
  const chapter = CHAPTERS.find((item) => item.number === state.chapter);
  if (!chapter) throw new Error(`알 수 없는 장: ${state.chapter}`);
  return chapter;
}

export function canAdvance(state: GameState): boolean {
  const chapter = chapterOf(state);
  return state.chapter < LAST_CHAPTER && chapter.gate !== null && isMet(chapter.gate, state);
}

export function visiblePlaces(state: GameState): Place[] {
  return PLACES.filter((place) => isMet(place.when, state));
}

export function entriesAt(state: GameState, placeId: string): PlaceEntry[] {
  return PLACE_ENTRIES.filter(
    (entry) =>
      entry.place === placeId &&
      isMet(entry.when, state) &&
      (entry.untilChapter === undefined || state.chapter <= entry.untilChapter),
  );
}

function isObtainable(state: GameState, evidenceId: EvidenceId): boolean {
  const evidence = EVIDENCE_BY_ID[evidenceId];
  return Boolean(evidence) && isMet(evidence.unlock, state);
}

/** 그 장소에서 지금 받을 수 있는데 아직 받지 않은 증거 */
export function pendingAt(state: GameState, placeId: string): EvidenceId[] {
  return entriesAt(state, placeId)
    .flatMap((entry) => entry.evidence)
    .filter((id) => !state.ownedEvidence.includes(id) && isObtainable(state, id));
}

export function autoGrantable(state: GameState): EvidenceId[] {
  return EVIDENCE.filter(
    (item) =>
      item.acquire !== 'place' &&
      !state.ownedEvidence.includes(item.id) &&
      isMet(item.unlock, state),
  ).map((item) => item.id);
}

export function visiblePeople(state: GameState): Person[] {
  return PEOPLE.filter((person) => isMet(person.when, state));
}

export function topicsFor(state: GameState, personId: string): Topic[] {
  return TOPICS.filter((topic) => topic.person === personId && isMet(topic.when, state));
}

export function hasUnheard(state: GameState, personId: string): boolean {
  return topicsFor(state, personId).some((topic) => !state.heardTopics.includes(topic.id));
}

export function isStatementVisible(state: GameState, topic: Topic, statement: Statement): boolean {
  if (!state.heardTopics.includes(topic.id)) return false;
  return statement.when ? isMet(statement.when, state) : true;
}

export function isLawyered(state: GameState): boolean {
  return isMet({ presented: LAWYER_TRIGGER }, state);
}

export type PresentOutcome =
  | { kind: 'hit'; text: string; memo?: string }
  | { kind: 'miss'; scope: string; reply: string };

export function judgePresentation(
  state: GameState,
  statementId: string,
  evidenceId: EvidenceId,
): PresentOutcome {
  const found = STATEMENT_BY_ID[statementId];
  const evidence = EVIDENCE_BY_ID[evidenceId];
  if (!found || !evidence) throw new Error(`알 수 없는 제시: ${statementId} ← ${evidenceId}`);
  const person = PERSON_BY_ID[found.topic.person];
  const miss: PresentOutcome = { kind: 'miss', scope: evidence.scope, reply: person.fallback };

  if (person.id === 'dohyeon' && isLawyered(state)) {
    return { ...miss, reply: LAWYER_FALLBACK };
  }
  const rebuttal = found.statement.rebuttals.find(
    (item) => item.evidence === evidenceId && (!item.requires || isMet(item.requires, state)),
  );
  if (!rebuttal) return miss;
  return { kind: 'hit', text: rebuttal.text, memo: rebuttal.memo };
}

export function isPresented(state: GameState, statementId: string, evidenceId: string): boolean {
  return isMet({ presented: { statement: statementId, evidence: evidenceId } }, state);
}

export function visibleDeductions(state: GameState): Deduction[] {
  return DEDUCTIONS.filter((item) => state.chapter >= item.chapter);
}

export type DeductionResult = { correct: boolean; overlap: number; hints: string[] };

export function judgeDeduction(deductionId: string, picked: EvidenceId[]): DeductionResult {
  const deduction = DEDUCTIONS.find((item) => item.id === deductionId);
  if (!deduction) throw new Error(`알 수 없는 추론: ${deductionId}`);
  const overlap = picked.filter((id) => deduction.answer.includes(id)).length;
  const correct = picked.length === DEDUCTION_SIZE && overlap === DEDUCTION_SIZE;
  const hints = correct
    ? []
    : DEDUCTION_HINTS.filter(
        (hint) =>
          hint.deductions.includes(deductionId) && hint.evidence.some((id) => picked.includes(id)),
      ).map((hint) => hint.text);
  return { correct, overlap, hints };
}

export function isReportOpen(state: GameState): boolean {
  return state.chapter === LAST_CHAPTER && state.ceoMeeting === 'declined';
}

export function canAttach(state: GameState, item: ReportItem): boolean {
  return isMet(item.requires, state);
}

export function attachedItems(state: GameState): ReportItemId[] {
  return REPORT_ITEMS.filter(
    (item) => state.report.items[item.id] === 'attached' && canAttach(state, item),
  ).map((item) => item.id);
}

export function canSubmit(state: GameState): boolean {
  if (!isReportOpen(state)) return false;
  return state.report.accused !== null || state.viewedEvidence.includes('E08');
}

/** docs/rules.md 8절. 위에서부터 확인한다. */
export function judgeEnding(state: GameState): EndingId {
  if (state.ceoMeeting === 'accepted') return 'silence';
  if (state.report.accused !== null) return 'wrongCulprit';
  const attached = attachedItems(state);
  if (attached.length === REPORT_ITEMS.length) return 'truth';
  if (attached.includes('R3')) return 'incomplete';
  if (attached.includes('R2')) return 'oneMan';
  return 'tragedy';
}
