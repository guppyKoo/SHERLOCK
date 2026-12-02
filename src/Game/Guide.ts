import { PLACES } from '../Content/Places.ts';
import { TOPICS } from '../Content/Topics.ts';
import { has, isMet, presented } from './Conditions.ts';
import { canAdvance, isReportOpen, pendingAt, visiblePeople, visiblePlaces } from './Selectors.ts';
import type { Condition, GameState } from './Types.ts';

export type GuideStep =
  | { kind: 'place'; placeId: string; hint: string }
  | { kind: 'read'; evidenceId: string; hint: string }
  | { kind: 'ask'; personId: string; topicId: string; hint: string }
  | { kind: 'present'; personId: string; statement: string; evidence: string; hint: string }
  | { kind: 'deduce'; deductionId: string; hint: string }
  | { kind: 'ceo'; hint: string }
  | { kind: 'report'; hint: string }
  | { kind: 'advance'; hint: string };

type ScriptedStep = { chapter: number; when: Condition; step: GuideStep; done: Condition };

const present = (
  chapter: number,
  personId: string,
  statement: string,
  evidence: string,
  hint: string,
  when: Condition = { all: [] },
): ScriptedStep => ({
  chapter,
  when: { all: [{ has: evidence }, when] },
  step: { kind: 'present', personId, statement, evidence, hint },
  done: presented(statement, evidence),
});

const deduce = (chapter: number, deductionId: string, needs: string[], hint: string): ScriptedStep => ({
  chapter,
  when: has(...needs),
  step: { kind: 'deduce', deductionId, hint },
  done: { solved: deductionId },
});

/** 장마다 이야기가 권하는 순서. 힌트는 어디로 갈지만 말하고 무엇을 고를지는 말하지 않는다. */
const SCRIPTED: ScriptedStep[] = [
  present(1, 'dohyeon', 'DH-1', 'E02', '이도현의 말과 보안실의 기록이 맞지 않는다. 그에게 다시 간다.', { heard: 'DH-1' }),
  present(1, 'minseok', 'MS-1', 'E02', '최민석의 말도 기록과 다르다.', { heard: 'MS-1' }),
  present(1, 'nayeon', 'NY-1', 'E04', '김나연은 오늘 서윤과 말한 적이 없다고 했다. 신고 녹취를 다시 떠올린다.', { heard: 'NY-1' }),
  present(2, 'nayeon', 'NY-2', 'E09', '김나연은 들은 얘기라고 했다. 돌고 있는 화면을 그에게 보여 준다.', { heard: 'NY-2' }),
  present(2, 'dohyeon', 'DH-2', 'E09', '이도현 본인에게 그 화면을 보여 준다.', { heard: 'DH-2' }),
  deduce(2, 'D3', ['E17', 'E18', 'E23'], '거절과 반려 사이의 순서를 수첩에서 정리한다.'),
  deduce(3, 'D1', ['E09', 'E10', 'E11'], '같은 대화의 두 기록과 서윤의 말을 수첩에서 나란히 놓는다.'),
  present(3, 'dohyeon', 'DH-3', 'E10', '"서로 원해서"라던 이도현에게 복원된 대화를 내민다.'),
  deduce(3, 'D2', ['E10', 'E11', 'E12'], '이도현에 대한 수사를 요청할 근거를 수첩에서 세운다.'),
  deduce(4, 'D4', ['E26', 'E27', 'E28'], '3년 전 신고자가 받은 대우를 수첩에서 정리한다.'),
  deduce(5, 'D6', ['E07', 'E14', 'E16'], '약물의 출처를 따로 조사해야 하는 이유를 수첩에서 세운다.'),
  present(6, 'yujin', 'YJ-4a', 'E22', '정유진은 부탁받은 적이 없다고 했다.', { heard: 'YJ-4' }),
  present(6, 'yujin', 'YJ-4b', 'E26', '정유진은 전에 있던 일을 모른다고 했다.', { heard: 'YJ-4' }),
  present(6, 'yujin', 'YJ-4c', 'E31', '정유진은 스스로 빠졌다고 했다. 날짜를 보여 준다.', { heard: 'YJ-4' }),
  present(6, 'jaehyeok', 'JY-4', 'E31', '윤재혁은 혼자 나서는 것을 두려워한다. 그가 혼자가 아님을 보여 준다.', { heard: 'JY-4' }),
  deduce(6, 'D5', ['E29', 'E30', 'E31'], '회사가 신고를 알고 있었는지 수첩에서 세운다.'),
  deduce(6, 'D7', ['E31', 'E34', 'E38'], '이직이 막힌 경위를 수첩에서 잇는다.'),
  deduce(7, 'D8', ['E35', 'E36', 'E37'], '그날 당신을 부른 사람이 누구였는지 수첩에서 확인한다.'),
  deduce(7, 'D9', ['E01', 'E06', 'E08'], '사망 경위를 어떻게 기록할지 수첩에서 정한다.'),
  present(7, 'taesik', 'TS-1', 'E31', '대표는 신고를 처음 들었다고 했다.', { heard: 'TS-0' }),
  present(7, 'taesik', 'TS-2', 'E30', '대표는 본인도 받아들였을 것이라고 했다.', { heard: 'TS-0' }),
  present(7, 'taesik', 'TS-3', 'E38', '대표는 이직에 관여하지 않는다고 했다.', { heard: 'TS-0' }),
  present(7, 'taesik', 'TS-3', 'E31', '취소 통지 옆에 하루 전의 메일을 놓는다.', presented('TS-3', 'E38')),
];

function placeName(placeId: string): string {
  return PLACES.find((place) => place.id === placeId)?.name ?? placeId;
}

/** 지금 이야기가 권하는 다음 한 걸음. 권할 것이 없으면 null. */
export function nextGuide(state: GameState): GuideStep | null {
  if (state.ending !== null) return null;

  const unread = state.ownedEvidence.find((id) => !state.viewedEvidence.includes(id));
  if (unread) return { kind: 'read', evidenceId: unread, hint: '새로 얻은 기록을 읽는다.' };

  const place = visiblePlaces(state).find((item) => pendingAt(state, item.id).length > 0);
  if (place) return { kind: 'place', placeId: place.id, hint: `${placeName(place.id)}에 확인할 것이 있다.` };

  const people = visiblePeople(state).filter((person) => person.interviewable);
  for (const person of people) {
    const topic = TOPICS.find(
      (item) => item.person === person.id && isMet(item.when, state) && !state.heardTopics.includes(item.id),
    );
    if (topic) {
      return { kind: 'ask', personId: person.id, topicId: topic.id, hint: `${person.name}에게 물어볼 것이 있다.` };
    }
  }

  const scripted = SCRIPTED.find(
    (item) => item.chapter <= state.chapter && isMet(item.when, state) && !isMet(item.done, state),
  );
  if (scripted) return scripted.step;

  if (canAdvance(state)) return { kind: 'advance', hint: '이 장에서 볼 것은 다 보았다. 다음 장으로 넘어간다.' };
  if (state.heardTopics.includes('TS-0') && state.ceoMeeting === 'none') {
    return { kind: 'ceo', hint: '대표의 제안에 답해야 한다.' };
  }
  if (isReportOpen(state)) return { kind: 'report', hint: '수첩에서 최종 보고서를 정리해 제출한다.' };
  return null;
}
