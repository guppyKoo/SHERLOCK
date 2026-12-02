import { ALWAYS, has } from '../Game/Conditions.ts';
import type { Person } from './Model.ts';

export const LAWYER_FALLBACK = '"변호인을 통해 답하겠습니다."';

export const PEOPLE: Person[] = [
  {
    id: 'hyeonu',
    name: '장현우',
    role: '담당 형사 · 39',
    blurb: '현장을 인계받은 형사. 본 대로만 말하고, 본 대로만 듣겠다고 했다.',
    portrait: 'jang-hyeonu',
    when: ALWAYS,
    fallback: '',
    interviewable: false,
  },
  {
    id: 'nayeon',
    name: '김나연',
    role: '사원 · 26',
    blurb: '서윤에게 업무를 배운 후배이자 최초 신고자.',
    portrait: 'kim-nayeon',
    when: ALWAYS,
    fallback: '"그건…… 제가 뭐라고 말씀드릴 수 있는 게 아닌 것 같아요."',
    interviewable: true,
  },
  {
    id: 'dohyeon',
    name: '이도현',
    role: '차장 · 38',
    blurb: '후배를 도와준 상사로 자신을 소개한다.',
    portrait: 'lee-dohyeon',
    when: ALWAYS,
    fallback: '"그 서류가 저와 무슨 상관인지 모르겠습니다."',
    interviewable: true,
  },
  {
    id: 'minseok',
    name: '최민석',
    role: '과장 · 34',
    blurb: '기획안 반려는 업무 판단이었다고 한다.',
    portrait: 'choi-minseok',
    when: ALWAYS,
    fallback: '"그걸 왜 저한테 보여 주시는지 모르겠습니다."',
    interviewable: true,
  },
  {
    id: 'jeongho',
    name: '박정호',
    role: '부장 · 48',
    blurb: '17년 차 팀장. 별문제 없던 팀이라고 말한다.',
    portrait: 'park-jeongho',
    when: ALWAYS,
    fallback: '"그 건은 제가 말씀드릴 위치가 아닙니다."',
    interviewable: true,
  },
  {
    id: 'yujin',
    name: '정유진',
    role: '과장 · 37',
    blurb: '한때 서윤의 멘토였지만 멀어졌다고 한다.',
    portrait: 'jeong-yujin',
    when: ALWAYS,
    fallback: '"……그건 제가 아는 일이 아니에요."',
    interviewable: true,
  },
  {
    id: 'jaehyeok',
    name: '윤재혁',
    role: '사원 · 28',
    blurb: '서윤과 가까웠지만 말을 아낀다.',
    portrait: 'yoon-jaehyeok',
    when: ALWAYS,
    fallback: '"죄송합니다. 그건 제가 본 게 아니라서요."',
    interviewable: true,
  },
  {
    id: 'jihye',
    name: '서지혜',
    role: '전 직원 · 33',
    blurb: '2023년에 팀을 떠났다. 지금은 다른 회사의 팀장이다.',
    portrait: 'seo-jihye',
    when: has('E25', 'E26', 'E27'),
    fallback: '"그건 제가 나온 뒤의 일이라 모르겠어요."',
    interviewable: true,
  },
  {
    id: 'taesik',
    name: '강태식',
    role: '대표이사 · 58',
    blurb: '12층 대표이사실에서 당신을 기다린다.',
    portrait: 'kang-taesik',
    when: { chapter: 7 },
    fallback: '"그 서류로 무엇을 말씀하시려는 건지 모르겠습니다."',
    interviewable: true,
  },
];

export const PERSON_BY_ID: Record<string, Person> = Object.fromEntries(
  PEOPLE.map((person) => [person.id, person]),
);

/** 살인 지목 대상이 되는 여섯 명 */
export const SUSPECT_IDS = ['nayeon', 'dohyeon', 'minseok', 'jeongho', 'yujin', 'jaehyeok'];

export const VICTIM = {
  name: '한서윤',
  role: '대리 · 31',
  blurb:
    '서비스기획팀 5년 차. 여행지에서 사진을 찍고, 언젠가 작은 브랜드를 만드는 일을 꿈꿨다.',
  portrait: 'han-seoyun',
};
