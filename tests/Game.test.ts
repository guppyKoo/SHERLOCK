import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EVIDENCE, EVIDENCE_BY_ID } from '../src/Content/Evidence.ts';
import { PERSON_BY_ID } from '../src/Content/People.ts';
import { PLACES, PLACE_ENTRIES } from '../src/Content/Places.ts';
import { CHAPTERS, DEDUCTIONS, DEDUCTION_HINTS, ENDINGS, REPORT_ITEMS } from '../src/Content/Story.ts';
import { STATEMENT_BY_ID, TOPICS, TOPIC_BY_ID } from '../src/Content/Topics.ts';
import { isMet } from '../src/Game/Conditions.ts';
import * as Engine from '../src/Game/Engine.ts';
import { isGameState, loadGame, parseSave, saveGame, SAVE_KEY, BROKEN_SAVE_KEY } from '../src/Game/Save.ts';
import { canAdvance, canSubmit, judgeDeduction, judgeEnding, judgePresentation, visiblePlaces } from '../src/Game/Selectors.ts';
import type { Condition, GameState } from '../src/Game/Types.ts';

// ── 조건식
test('조건식은 장·보유·열람·청취·제시·해결과 그 조합을 판정한다', () => {
  const state = Engine.newGame('홍길동');
  assert.equal(isMet({ chapter: 1 }, state), true);
  assert.equal(isMet({ chapter: 2 }, state), false);
  assert.equal(isMet({ has: 'E35' }, state), true);
  assert.equal(isMet({ viewed: 'E35' }, state), false);
  assert.equal(isMet({ all: [{ has: 'E35' }, { chapter: 2 }] }, state), false);
  assert.equal(isMet({ any: [{ has: 'E35' }, { chapter: 2 }] }, state), true);
  assert.equal(isMet({ all: [] }, state), true);
});

// ── 콘텐츠 무결성
function collectRefs(condition: Condition, out: { evidence: string[]; topics: string[]; statements: string[]; deductions: string[] }): void {
  if ('has' in condition) out.evidence.push(condition.has);
  else if ('viewed' in condition) out.evidence.push(condition.viewed);
  else if ('heard' in condition) out.topics.push(condition.heard);
  else if ('presented' in condition) {
    out.statements.push(condition.presented.statement);
    out.evidence.push(condition.presented.evidence);
  } else if ('solved' in condition) out.deductions.push(condition.solved);
  else if ('all' in condition) condition.all.forEach((inner) => collectRefs(inner, out));
  else if ('any' in condition) condition.any.forEach((inner) => collectRefs(inner, out));
}

test('모든 조건과 대본이 실제로 있는 증거·질문·진술·추론만 가리킨다', () => {
  const refs = { evidence: [] as string[], topics: [] as string[], statements: [] as string[], deductions: [] as string[] };
  const conditions: Condition[] = [
    ...EVIDENCE.map((item) => item.unlock),
    ...TOPICS.map((topic) => topic.when),
    ...TOPICS.flatMap((topic) => topic.statements.flatMap((s) => [s.when, ...s.rebuttals.map((r) => r.requires)])).filter((c): c is Condition => Boolean(c)),
    ...PLACES.map((place) => place.when),
    ...PLACE_ENTRIES.map((entry) => entry.when),
    ...CHAPTERS.map((chapter) => chapter.gate).filter((c): c is Condition => c !== null),
    ...REPORT_ITEMS.map((item) => item.requires),
  ];
  conditions.forEach((condition) => collectRefs(condition, refs));
  refs.evidence.push(
    ...PLACE_ENTRIES.flatMap((entry) => entry.evidence),
    ...TOPICS.flatMap((topic) => topic.statements.flatMap((s) => [...s.rebuttals.map((r) => r.evidence), ...(s.combo?.evidences ?? [])])),
    ...DEDUCTIONS.flatMap((item) => item.answer),
    ...DEDUCTION_HINTS.flatMap((hint) => hint.evidence),
  );
  for (const id of refs.evidence) assert.ok(EVIDENCE_BY_ID[id], `없는 증거: ${id}`);
  for (const id of refs.topics) assert.ok(TOPIC_BY_ID[id], `없는 질문: ${id}`);
  for (const id of refs.statements) assert.ok(STATEMENT_BY_ID[id], `없는 진술: ${id}`);
  for (const id of refs.deductions) assert.ok(DEDUCTIONS.some((d) => d.id === id), `없는 추론: ${id}`);
  for (const topic of TOPICS) assert.ok(PERSON_BY_ID[topic.person], `없는 인물: ${topic.person}`);
  for (const entry of PLACE_ENTRIES) assert.ok(PLACES.some((p) => p.id === entry.place), `없는 장소: ${entry.place}`);
});

test('증거는 40건이고, 장소에서 받는 증거는 빠짐없이 어느 장소엔가 놓여 있다', () => {
  assert.equal(EVIDENCE.length, 40);
  const placed = new Set(PLACE_ENTRIES.flatMap((entry) => entry.evidence));
  for (const item of EVIDENCE) {
    if (item.acquire === 'place') assert.ok(placed.has(item.id), `${item.id}가 어느 장소에도 없다`);
    else assert.ok(!placed.has(item.id) || item.acquire === 'start', `${item.id}는 장소 증거가 아니다`);
  }
  assert.equal(new Set(TOPICS.flatMap((t) => t.statements.map((s) => s.id))).size, TOPICS.flatMap((t) => t.statements).length);
  assert.equal(ENDINGS.length, 6);
});

// ── 완주 스크립트
function visitAll(state: GameState): GameState {
  return visiblePlaces(state).reduce((acc, place) => Engine.visitPlace(acc, place.id), state);
}
function viewAll(state: GameState): GameState {
  return state.ownedEvidence.reduce((acc, id) => Engine.viewEvidence(acc, id), state);
}
function ask(state: GameState, ...ids: string[]): GameState {
  return ids.reduce((acc, id) => {
    const next = Engine.askTopic(acc, id);
    assert.ok(next.heardTopics.includes(id), `질문할 수 없다: ${id}`);
    return next;
  }, state);
}
function present(state: GameState, statement: string, evidence: string): GameState {
  const next = Engine.presentEvidence(state, statement, evidence);
  assert.ok(isMet({ presented: { statement, evidence } }, next), `제시가 먹히지 않는다: ${statement} ← ${evidence}`);
  return next;
}
function solve(state: GameState, id: string): GameState {
  const answer = DEDUCTIONS.find((d) => d.id === id)!.answer;
  const next = Engine.solveDeduction(state, id, answer);
  assert.ok(next.solvedDeductions.includes(id), `추론을 풀 수 없다: ${id}`);
  return next;
}
function advance(state: GameState): GameState {
  assert.ok(canAdvance(state), `${state.chapter}장에서 넘어갈 수 없다`);
  return Engine.advanceChapter(state);
}
/** 관문만 통과하는 최소 경로로 7장에 도착한다 */
function minimalToChapter7(): GameState {
  let s = Engine.newGame('홍길동');
  s = visitAll(s);
  s = ask(s, 'NY-1', 'DH-1', 'MS-1', 'JH-1', 'YJ-1', 'JY-1');
  s = present(s, 'DH-1', 'E02');
  s = advance(s); // 2
  s = visitAll(s);
  s = ask(s, 'DH-2');
  s = present(s, 'DH-2', 'E09');
  s = advance(s); // 3
  s = visitAll(s);
  s = ask(s, 'JY-2', 'JY-3');
  s = visitAll(s);
  s = solve(s, 'D1');
  s = advance(s); // 4
  s = viewAll(visitAll(s));
  s = visitAll(s);
  s = ask(s, 'SJ-1');
  s = advance(s); // 5
  s = viewAll(visitAll(s));
  s = advance(s); // 6
  s = viewAll(visitAll(s));
  s = advance(s); // 7
  return s;
}
/** 모든 것을 확보하고 모든 추론을 푼다 */
function fullToChapter7(): GameState {
  let s = minimalToChapter7();
  s = ask(s, 'NY-2');
  s = present(s, 'NY-2', 'E09');
  s = ask(s, 'YJ-4', 'JY-4');
  s = present(s, 'YJ-4a', 'E22');
  s = present(s, 'YJ-4b', 'E26');
  s = present(s, 'YJ-4c', 'E31');
  s = present(s, 'JY-4', 'E31');
  s = viewAll(visitAll(s));
  s = viewAll(visitAll(s));
  s = viewAll(visitAll(s));
  for (const d of DEDUCTIONS) if (!s.solvedDeductions.includes(d.id)) s = solve(s, d.id);
  return s;
}
function decline(state: GameState): GameState {
  return Engine.answerCeo(ask(state, 'TS-0'), 'declined');
}
function attach(state: GameState, ...ids: string[]): GameState {
  return ids.reduce((acc, id) => Engine.setReportItem(acc, id as 'R1', 'attached'), state);
}

test('모든 것을 조사하면 증거 40건을 전부 얻는다', () => {
  const s = fullToChapter7();
  assert.deepEqual([...s.ownedEvidence].sort(), EVIDENCE.map((e) => e.id).sort());
});

test('최소 경로로도 7장에 도착하고 보고서를 낼 수 있다 — 개인의 비극', () => {
  let s = decline(viewAll(visitAll(minimalToChapter7())));
  assert.ok(canSubmit(s));
  s = Engine.submitReport(s);
  assert.equal(s.ending, 'tragedy');
});

test('여섯 항목을 모두 입증하면 진실의 기록', () => {
  const s = Engine.submitReport(attach(decline(fullToChapter7()), 'R1', 'R2', 'R3', 'R4', 'R5', 'R6'));
  assert.equal(s.ending, 'truth');
});

test('조직 은폐는 실었지만 빈칸이 있으면 불완전한 정의', () => {
  const s = Engine.submitReport(attach(decline(fullToChapter7()), 'R1', 'R2', 'R3'));
  assert.equal(s.ending, 'incomplete');
});

test('이도현의 범죄만 실으면 한 사람의 범죄', () => {
  const s = Engine.submitReport(attach(decline(fullToChapter7()), 'R1', 'R2'));
  assert.equal(s.ending, 'oneMan');
});

test('대표의 제안을 받아들이면 침묵의 대가', () => {
  const s = Engine.answerCeo(ask(fullToChapter7(), 'TS-0'), 'accepted');
  assert.equal(s.ending, 'silence');
});

test('누군가를 살인범으로 지목하면 감정서 없이도 제출되고 잘못된 범인', () => {
  let s = decline(minimalToChapter7());
  assert.equal(canSubmit(s), false, 'E08을 읽기 전에는 정식 제출이 막힌다');
  s = Engine.setAccused(s, 'minseok');
  assert.ok(canSubmit(s));
  assert.equal(Engine.submitReport(s).ending, 'wrongCulprit');
});

test('풀지 않은 추론의 항목은 첨부를 골라도 실리지 않는다', () => {
  const s = attach(decline(viewAll(visitAll(minimalToChapter7()))), 'R2', 'R3');
  assert.equal(judgeEnding(s), 'tragedy');
});

test('엔딩을 본 뒤 보고서 직전으로 돌아가 다른 결말을 고를 수 있다', () => {
  let s = Engine.answerCeo(ask(fullToChapter7(), 'TS-0'), 'accepted');
  s = Engine.reopenReport(s);
  assert.equal(s.ending, null);
  s = Engine.submitReport(attach(Engine.answerCeo(s, 'declined'), 'R1', 'R2', 'R3', 'R4', 'R5', 'R6'));
  assert.deepEqual(s.seenEndings, ['silence', 'truth']);
});

// ── 심문과 추론
test('빗나간 제시는 확인 범위와 기본 응답을 돌려주고 이력에 남지 않는다', () => {
  let s = ask(visitAll(Engine.newGame('홍길동')), 'JH-1');
  const outcome = judgePresentation(s, 'JH-1', 'E01');
  assert.equal(outcome.kind, 'miss');
  s = Engine.presentEvidence(s, 'JH-1', 'E01');
  assert.equal(s.presentations.length, 0);
});

test('이도현은 복원된 대화를 본 뒤 변호인을 통해서만 답한다', () => {
  let s = minimalToChapter7();
  assert.equal(judgePresentation(s, 'DH-1', 'E03').kind, 'hit');
  s = present(s, 'DH-3', 'E10');
  const after = judgePresentation(s, 'DH-1', 'E03');
  assert.equal(after.kind, 'miss');
  assert.match(after.kind === 'miss' ? after.reply : '', /변호인/);
});

test('대표에게 10월 6일 메일은 취소 통지를 먼저 놓은 뒤에만 통한다', () => {
  let s = ask(fullToChapter7(), 'TS-0');
  assert.equal(judgePresentation(s, 'TS-3', 'E31').kind, 'miss');
  s = present(s, 'TS-3', 'E38');
  assert.equal(judgePresentation(s, 'TS-3', 'E31').kind, 'hit');
});

test('추론 오답은 맞물린 개수와 전용 문구를 돌려준다', () => {
  const result = judgeDeduction('D2', ['E10', 'E11', 'E15']);
  assert.equal(result.correct, false);
  assert.equal(result.overlap, 2);
  assert.equal(result.hints.length, 1);
  assert.equal(judgeDeduction('D2', ['E12', 'E10', 'E11']).correct, true);
});

test('E35의 발신인을 드러내는 E39는 예약 기록과 방문 기록을 모두 얻은 뒤에만 열린다', () => {
  const s = minimalToChapter7();
  assert.equal(s.ownedEvidence.includes('E39'), false);
  const visited = visitAll(visitAll(s));
  assert.ok(visited.ownedEvidence.includes('E39'));
  assert.equal(visited.ownedEvidence.includes('E40'), false, 'E40은 E39를 읽어야 열린다');
});

// ── 이름과 저장
test('이름은 공백을 지우고 12자로 자르며 비어 있으면 시작할 수 없다', () => {
  assert.equal(Engine.newGame('  홍길동  ').playerName, '홍길동');
  assert.equal(Engine.newGame('가'.repeat(20)).playerName.length, 12);
  assert.throws(() => Engine.newGame('   '));
});

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

test('저장한 진행은 그대로 불러와진다', () => {
  const storage = memoryStorage();
  const state = fullToChapter7();
  assert.ok(saveGame(storage, state));
  const loaded = loadGame(storage);
  assert.equal(loaded.status, 'ok');
  assert.deepEqual(loaded.status === 'ok' ? loaded.state : null, state);
});

test('읽을 수 없는 저장은 따로 보관하고 새로 시작하게 한다', () => {
  const storage = memoryStorage({ [SAVE_KEY]: '{"version":1,"chapter":99}' });
  assert.equal(loadGame(storage).status, 'broken');
  assert.equal(storage.data.get(BROKEN_SAVE_KEY), '{"version":1,"chapter":99}');
  assert.equal(storage.data.has(SAVE_KEY), false);
  assert.equal(parseSave('not json'), null);
  assert.equal(isGameState({ ...Engine.newGame('홍길동'), version: 2 }), false);
});

test('저장소를 쓸 수 없어도 게임은 죽지 않는다', () => {
  assert.equal(loadGame(null).status, 'unavailable');
  assert.equal(saveGame(null, Engine.newGame('홍길동')), false);
  const throwing = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); }, removeItem: () => {} };
  assert.equal(loadGame(throwing).status, 'unavailable');
  assert.equal(saveGame(throwing, Engine.newGame('홍길동')), false);
});

// ── 이야기 따라가기
test('권하는 걸음만 따라가도 막히지 않고 진실의 기록에 도달한다', async () => {
  const { nextGuide } = await import('../src/Game/Guide.ts');
  let s = Engine.newGame('홍길동');
  const MAX_STEPS = 400;
  for (let i = 0; i < MAX_STEPS && s.ending === null; i += 1) {
    const step = nextGuide(s);
    assert.ok(step, `${s.chapter}장에서 권할 걸음이 없다`);
    const before = s;
    if (step.kind === 'read') s = Engine.viewEvidence(s, step.evidenceId);
    else if (step.kind === 'place') s = Engine.visitPlace(s, step.placeId);
    else if (step.kind === 'ask') s = Engine.askTopic(s, step.topicId);
    else if (step.kind === 'present') s = Engine.presentEvidence(s, step.statement, step.evidence);
    else if (step.kind === 'deduce') s = solve(s, step.deductionId);
    else if (step.kind === 'advance') s = Engine.advanceChapter(s);
    else if (step.kind === 'ceo') s = Engine.answerCeo(s, 'declined');
    else s = Engine.submitReport(attach(s, 'R1', 'R2', 'R3', 'R4', 'R5', 'R6'));
    assert.notEqual(s, before, `걸음이 아무것도 바꾸지 않는다: ${JSON.stringify(step)}`);
  }
  assert.equal(s.ending, 'truth');
  assert.equal(s.ownedEvidence.length, 40);
});

// ── 증거 제시 힌트
test('힌트는 단계가 오를수록 좁혀지고 마지막 단계에서만 증거를 짚는다', async () => {
  const { presentHint, HINT_LEVELS } = await import('../src/Game/Hints.ts');
  const topicId = STATEMENT_BY_ID['DH-1'].topic.id;
  const asked = Engine.askTopic(Engine.newGame('홍길동'), topicId);

  const missing = presentHint(asked, 'DH-1', HINT_LEVELS);
  assert.equal(missing.status, 'missing');
  assert.equal(missing.evidenceId, undefined);

  const ready = Engine.visitPlace(asked, 'security');
  assert.equal(presentHint(ready, 'DH-1', 1).status, 'ready');
  assert.equal(presentHint(ready, 'DH-1', 1).evidenceId, undefined);
  assert.equal(presentHint(ready, 'DH-1', 2).evidenceId, undefined);
  assert.match(presentHint(ready, 'DH-1', 2).text, /1장/);
  assert.equal(presentHint(ready, 'DH-1', HINT_LEVELS).evidenceId, 'E02');

  const done = Engine.presentEvidence(ready, 'DH-1', 'E02');
  const rest = STATEMENT_BY_ID['DH-1'].statement.rebuttals.filter((item) => item.evidence !== 'E02');
  if (rest.length === 0) assert.equal(presentHint(done, 'DH-1', 1).status, 'done');
});

test('관련 기록은 가진 증거 가운데 그 인물의 진술을 흔들거나 이름이 적힌 것만 고른다', async () => {
  const { relatedEvidenceIds } = await import('../src/Game/Hints.ts');
  const state = Engine.visitPlace(Engine.newGame('홍길동'), 'security');
  const related = relatedEvidenceIds(state, 'dohyeon');
  assert.ok(related.includes('E02'));
  assert.ok(related.every((id) => state.ownedEvidence.includes(id)));
});
