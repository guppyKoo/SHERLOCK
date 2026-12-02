import { NAME_MAX_LENGTH } from './Engine.ts';
import type { GameState } from './Types.ts';
import { LAST_CHAPTER, REPORT_ITEM_IDS } from './Types.ts';

export const SAVE_KEY = 'sherlock-serim-case/save';
export const BROKEN_SAVE_KEY = 'sherlock-serim-case/save.broken';
export const SAVE_VERSION = 1;

const CEO_VALUES = ['none', 'declined', 'accepted'];
const ENDING_VALUES = ['silence', 'wrongCulprit', 'truth', 'incomplete', 'oneMan', 'tragedy'];

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type LoadResult =
  | { status: 'empty' }
  | { status: 'ok'; state: GameState }
  | { status: 'broken' }
  | { status: 'unavailable' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isReport(value: unknown): boolean {
  if (!isRecord(value) || !isRecord(value.items)) return false;
  const items = value.items;
  return (
    REPORT_ITEM_IDS.every((id) => items[id] === 'attached' || items[id] === 'withheld') &&
    (value.accused === null || typeof value.accused === 'string') &&
    typeof value.submitted === 'boolean'
  );
}

export function isGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false;
  const chapter = value.chapter;
  return (
    value.version === SAVE_VERSION &&
    typeof value.playerName === 'string' &&
    value.playerName.length > 0 &&
    value.playerName.length <= NAME_MAX_LENGTH &&
    typeof chapter === 'number' &&
    Number.isInteger(chapter) &&
    chapter >= 1 &&
    chapter <= LAST_CHAPTER &&
    typeof value.introShown === 'number' &&
    isStringArray(value.ownedEvidence) &&
    isStringArray(value.viewedEvidence) &&
    isStringArray(value.heardTopics) &&
    Array.isArray(value.presentations) &&
    value.presentations.every(
      (item) => isRecord(item) && typeof item.statement === 'string' && typeof item.evidence === 'string',
    ) &&
    isStringArray(value.solvedDeductions) &&
    typeof value.ceoMeeting === 'string' &&
    CEO_VALUES.includes(value.ceoMeeting) &&
    isReport(value.report) &&
    (value.ending === null || (typeof value.ending === 'string' && ENDING_VALUES.includes(value.ending))) &&
    isStringArray(value.seenEndings)
  );
}

/** 버전이 올라가면 여기서 이전 형식을 새 형식으로 옮긴다 */
export function migrate(value: unknown): unknown {
  return value;
}

export function parseSave(raw: string): GameState | null {
  try {
    const migrated = migrate(JSON.parse(raw));
    return isGameState(migrated) ? migrated : null;
  } catch {
    return null;
  }
}

export function loadGame(storage: StorageLike | null): LoadResult {
  if (!storage) return { status: 'unavailable' };
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (raw === null) return { status: 'empty' };
    const state = parseSave(raw);
    if (state) return { status: 'ok', state };
    // 읽을 수 없는 저장은 덮어쓰지 않고 따로 보관한다
    storage.setItem(BROKEN_SAVE_KEY, raw);
    storage.removeItem(SAVE_KEY);
    return { status: 'broken' };
  } catch {
    return { status: 'unavailable' };
  }
}

export function saveGame(storage: StorageLike | null, state: GameState): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearGame(storage: StorageLike | null): void {
  try {
    storage?.removeItem(SAVE_KEY);
  } catch {
    // 저장소를 쓸 수 없는 환경에서는 지울 것도 없다
  }
}

export function browserStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}
