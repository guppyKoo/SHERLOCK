import { EVIDENCE_BY_ID } from '../Content/Evidence.ts';
import { PERSON_BY_ID } from '../Content/People.ts';
import { STATEMENT_BY_ID, TOPICS } from '../Content/Topics.ts';
import { isMet } from './Conditions.ts';
import { isLawyered, isPresented } from './Selectors.ts';
import type { EvidenceId, GameState } from './Types.ts';

export const HINT_LEVELS = 3;

export type HintStatus = 'ready' | 'missing' | 'done' | 'closed';

export interface PresentHint {
  status: HintStatus;
  text: string;
  /** 마지막 단계에서만 채워진다 */
  evidenceId?: EvidenceId;
}

const DONE: PresentHint = { status: 'done', text: '이 말에는 더 내밀 것이 없다.' };
const MISSING: PresentHint = {
  status: 'missing',
  text: '이 말을 흔들 기록이 아직 손에 없다. 다른 곳을 먼저 살핀다.',
};
const CLOSED: PresentHint = { status: 'closed', text: '변호인 뒤에 선 그는 무엇을 내밀어도 답하지 않는다.' };

/** 진술에 내밀 증거를 단계별로 좁혀 알려 준다. 1단계는 있는지만, 2단계는 어느 장의 기록인지, 3단계는 증거를 짚는다. */
export function presentHint(state: GameState, statementId: string, level: number): PresentHint {
  const found = STATEMENT_BY_ID[statementId];
  if (!found) throw new Error(`알 수 없는 진술: ${statementId}`);
  if (found.topic.person === 'dohyeon' && isLawyered(state)) return CLOSED;

  const left = found.statement.rebuttals.filter((item) => !isPresented(state, statementId, item.evidence));
  if (left.length === 0) return DONE;
  const target = left.find(
    (item) => state.ownedEvidence.includes(item.evidence) && (!item.requires || isMet(item.requires, state)),
  );
  if (!target) return MISSING;

  const evidence = EVIDENCE_BY_ID[target.evidence];
  if (level <= 1) return { status: 'ready', text: '지금 가진 기록 가운데 이 말과 어긋나는 것이 있다.' };
  if (level < HINT_LEVELS) {
    const peers = state.ownedEvidence.filter((id) => EVIDENCE_BY_ID[id].chapter === evidence.chapter).length;
    return { status: 'ready', text: `${evidence.chapter}장에서 얻은 기록 ${peers}건 가운데 하나다.` };
  }
  return { status: 'ready', text: `${evidence.id} · ${evidence.title}`, evidenceId: evidence.id };
}

/** 가진 증거 가운데 그 인물의 진술과 맞물리거나 그 이름이 적힌 것 */
export function relatedEvidenceIds(state: GameState, personId: string): EvidenceId[] {
  const name = PERSON_BY_ID[personId]?.name ?? '';
  const rebutting = new Set(
    TOPICS.filter((topic) => topic.person === personId).flatMap((topic) =>
      topic.statements.flatMap((statement) => statement.rebuttals.map((item) => item.evidence)),
    ),
  );
  return state.ownedEvidence.filter((id) => {
    const evidence = EVIDENCE_BY_ID[id];
    return rebutting.has(id) || (name !== '' && `${evidence.title}\n${evidence.body}`.includes(name));
  });
}

/** 반박할 것이 있었고 모두 내민 진술 */
export function isStatementSettled(state: GameState, statementId: string): boolean {
  const rebuttals = STATEMENT_BY_ID[statementId]?.statement.rebuttals ?? [];
  return rebuttals.length > 0 && rebuttals.every((item) => isPresented(state, statementId, item.evidence));
}
