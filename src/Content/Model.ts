import type { Condition, EndingId, EvidenceId, ReportItemId } from '../Game/Types.ts';

export type Acquire = 'start' | 'place' | 'auto';

export type EvidenceRule = {
  acquire: Acquire;
  unlock: Condition;
  /** 지정되지 않은 곳에 제시했을 때 나오는 '확인 범위' 한 줄 */
  scope: string;
};

export type Evidence = EvidenceRule & {
  id: EvidenceId;
  title: string;
  body: string;
  chapter: number;
};

export type Rebuttal = {
  evidence: EvidenceId;
  text: string;
  memo?: string;
  /** 이 조건이 맞아야 유효한 제시로 친다 */
  requires?: Condition;
};

export type Statement = {
  id: string;
  text: string;
  /** 생략하면 속한 질문을 들었을 때 나타난다 */
  when?: Condition;
  rebuttals: Rebuttal[];
  combo?: { evidences: EvidenceId[]; text: string };
};

export type Topic = {
  id: string;
  person: string;
  when: Condition;
  question: string;
  /** 답변 앞에 붙는 지문 */
  note?: string;
  statements: Statement[];
  memo?: string;
};

export type Person = {
  id: string;
  name: string;
  role: string;
  blurb: string;
  portrait?: string;
  when: Condition;
  fallback: string;
  interviewable: boolean;
};

export type PlaceEntry = {
  id: string;
  place: string;
  when: Condition;
  /** 이 장을 넘기면 더 이상 보이지 않는다 */
  untilChapter?: number;
  text: string;
  evidence: EvidenceId[];
  opensPerson?: string;
};

export type Place = { id: string; name: string; scene?: string; when: Condition };

export type Chapter = {
  number: number;
  title: string;
  intro: string;
  outro: string;
  briefing: string;
  gate: Condition | null;
  gateHint: string;
};

export type Deduction = {
  id: string;
  question: string;
  chapter: number;
  answer: EvidenceId[];
  conclusion: string;
};

export type DeductionHint = { deductions: string[]; evidence: EvidenceId[]; text: string };

export type ReportItem = {
  id: ReportItemId;
  title: string;
  requires: Condition;
  withheldLine: string;
};

export type Ending = {
  id: EndingId;
  title: string;
  paragraphs: string[];
};

export type EndingExtra = { when: Condition; text: string };
