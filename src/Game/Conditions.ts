import type { Condition, GameState } from './Types.ts';

export function isMet(condition: Condition, state: GameState): boolean {
  if ('chapter' in condition) return state.chapter >= condition.chapter;
  if ('has' in condition) return state.ownedEvidence.includes(condition.has);
  if ('viewed' in condition) return state.viewedEvidence.includes(condition.viewed);
  if ('heard' in condition) return state.heardTopics.includes(condition.heard);
  if ('presented' in condition) {
    const { statement, evidence } = condition.presented;
    return state.presentations.some(
      (item) => item.statement === statement && item.evidence === evidence,
    );
  }
  if ('solved' in condition) return state.solvedDeductions.includes(condition.solved);
  if ('ceo' in condition) return state.ceoMeeting === condition.ceo;
  if ('all' in condition) return condition.all.every((inner) => isMet(inner, state));
  return condition.any.some((inner) => isMet(inner, state));
}

export const ALWAYS: Condition = { all: [] };

export function has(...ids: string[]): Condition {
  return { all: ids.map((id) => ({ has: id })) };
}

export function presented(statement: string, evidence: string): Condition {
  return { presented: { statement, evidence } };
}
