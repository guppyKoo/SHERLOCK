import { EVIDENCE_BY_ID } from '../../Content/Evidence.ts';
import type { PlaceEntry, Topic } from '../../Content/Model.ts';
import { PERSON_BY_ID } from '../../Content/People.ts';
import { EMPTY_PLACE_TEXT } from '../../Content/Places.ts';
import {
  CHAPTERS,
  ENDINGS,
  ENDING_EXTRAS,
  FORMAL_ENDINGS,
  OPENING,
  REPORT_ITEMS,
  TRUTH_CLOSING,
} from '../../Content/Story.ts';
import { CEO_PROPOSAL, STATEMENT_BY_ID } from '../../Content/Topics.ts';
import { isMet } from '../../Game/Conditions.ts';
import type { PresentOutcome } from '../../Game/Selectors.ts';
import { attachedItems, entriesAt, isLawyered, isStatementVisible } from '../../Game/Selectors.ts';
import type { GameState } from '../../Game/Types.ts';
import { LAWYERED_MOOD, moodOf } from './Moods.ts';

export type Line = {
  kind: 'narration' | 'speech' | 'memo' | 'gain' | 'title';
  text: string;
  /** 말하는 사람의 표시 이름 */
  speaker?: string;
  /** 화면에 세울 인물 id */
  personId?: string;
  evidenceId?: string;
  scene?: string;
  sub?: string;
  /** 인물의 표정 키 */
  mood?: string;
  /** 배경 대신 화면을 채우는 이벤트 컷 */
  cg?: string;
  /** 장 제목 카드 등 인터페이스 그림 */
  card?: string;
};

const NAME_TOKEN = '{이름}';
const fill = (text: string, state: GameState): string => text.split(NAME_TOKEN).join(state.playerName);

const HANGUL_FIRST = 0xac00;
const HANGUL_LAST = 0xd7a3;
const FINAL_CONSONANT_CYCLE = 28;

/** 마지막 글자의 받침에 맞춰 을/를을 붙인다. 한글이 아니면 '을(를)'로 둔다. */
function withObjectParticle(word: string): string {
  const code = word.charCodeAt(word.length - 1);
  if (code < HANGUL_FIRST || code > HANGUL_LAST) return `${word}을(를)`;
  return (code - HANGUL_FIRST) % FINAL_CONSONANT_CYCLE === 0 ? `${word}를` : `${word}을`;
}

const narration = (text: string, scene?: string): Line => ({ kind: 'narration', text, scene });
const memo = (text: string): Line => ({ kind: 'memo', text });

function speech(personId: string, text: string, state: GameState, mood?: string): Line {
  return { kind: 'speech', personId, speaker: PERSON_BY_ID[personId]?.name ?? personId, text: fill(text, state), mood };
}

/** 장소 항목·질문·결말에 붙는 이벤트 컷 (Assets/events) */
const ENTRY_CG: Record<string, string> = {
  'police-3b': 'messages-restored',
  'hr-6': 'hr-handover',
  'police-6': 'october-documents',
  'frontDesk-7': 'visitor-applicant',
  'desk-7a': 'external-expert-folder',
};
const TOPIC_CG: Record<string, string> = { 'SJ-1': 'cafe-testimony' };
const ENDING_CG: Record<string, string> = {
  truth: 'ending-truth',
  incomplete: 'ending-incomplete',
  oneMan: 'ending-one-person',
  tragedy: 'ending-tragedy',
  wrongCulprit: 'ending-wrong',
  silence: 'ending-silence',
};
const OPENING_CG = 'opening-1417';
const LAWYER_CG = 'behind-counsel';
const ENVELOPE_CG = 'ceo-envelope';
const MEMORY_CG = 'seoyun-memory';
const ENVELOPE_WORD = '봉투';

function asked(text: string, state: GameState): Line {
  return { kind: 'speech', speaker: state.playerName, text };
}

export function gainLines(before: GameState, after: GameState): Line[] {
  return after.ownedEvidence
    .filter((id) => !before.ownedEvidence.includes(id))
    .map((id) => ({ kind: 'gain', text: EVIDENCE_BY_ID[id].title, evidenceId: id }));
}

export function chapterIntroLines(state: GameState): Line[] {
  const chapter = CHAPTERS.find((item) => item.number === state.chapter);
  if (!chapter) return [];
  const previous = CHAPTERS.find((item) => item.number === chapter.number - 1);
  const opening: Line[] = chapter.number === 1 ? OPENING.map((text) => ({ ...narration(text), cg: OPENING_CG })) : [];
  const outro = previous?.outro ? [narration(previous.outro)] : [];
  return [
    ...opening,
    ...outro,
    {
      kind: 'title',
      text: chapter.title,
      sub: `CHAPTER ${String(chapter.number).padStart(2, '0')}`,
      card: `chapter-${String(chapter.number).padStart(2, '0')}`,
    },
    narration(fill(chapter.intro, state), 'eighth-floor'),
    speech('hyeonu', chapter.briefing, state, moodOf('hyeonu', 'pressed')),
  ];
}

export function briefingLines(state: GameState): Line[] {
  const chapter = CHAPTERS.find((item) => item.number === state.chapter);
  return chapter ? [speech('hyeonu', chapter.briefing, state)] : [];
}

/** 그 장소에서 지금 들려줄 문구. 받을 것이 있는 항목과 증거 없는 항목만 읽는다. */
export function placeLines(state: GameState, placeId: string): { lines: Line[]; opensPerson?: string } {
  const relevant: PlaceEntry[] = entriesAt(state, placeId).filter(
    (entry) => entry.evidence.length === 0 || entry.evidence.some((id) => !state.ownedEvidence.includes(id)),
  );
  const lines = relevant.length > 0 ? relevant.map((entry) => ({ ...narration(fill(entry.text, state)), cg: ENTRY_CG[entry.id] })) : [narration(EMPTY_PLACE_TEXT)];
  return { lines, opensPerson: relevant.find((entry) => entry.opensPerson)?.opensPerson };
}

export function topicLines(state: GameState, topic: Topic): Line[] {
  const cg = TOPIC_CG[topic.id];
  const answers = topic.statements
    .filter((statement) => isStatementVisible(state, topic, statement))
    .map((statement) => ({ ...speech(topic.person, statement.text, state), cg }));
  return [
    topic.person === 'taesik' ? narration(topic.question) : asked(topic.question, state),
    ...(topic.note ? [narration(topic.note)] : []),
    ...answers,
    ...(topic.memo ? [memo(topic.memo)] : []),
  ];
}

export function presentLines(
  state: GameState,
  after: GameState,
  statementId: string,
  evidenceId: string,
  outcome: PresentOutcome,
): Line[] {
  const { statement, topic } = STATEMENT_BY_ID[statementId];
  const shown = narration(`${evidenceId} · ${withObjectParticle(EVIDENCE_BY_ID[evidenceId].title)} 내민다.`);
  if (outcome.kind === 'miss') {
    const mood = topic.person === 'dohyeon' && isLawyered(state) ? LAWYERED_MOOD : undefined;
    return [shown, memo(outcome.scope), speech(topic.person, outcome.reply, state, mood)];
  }
  const isExhausted = statement.rebuttals.every((item) =>
    isMet({ presented: { statement: statementId, evidence: item.evidence } }, after),
  );
  const becameLawyered = !isLawyered(state) && isLawyered(after);
  const mood = becameLawyered ? LAWYERED_MOOD : moodOf(topic.person, isExhausted ? 'broken' : 'pressed');
  const isComboNow =
    statement.combo !== undefined &&
    statement.combo.evidences.includes(evidenceId) &&
    statement.combo.evidences.every((id) => isMet({ presented: { statement: statementId, evidence: id } }, after));
  const revealed = topic.statements
    .filter((item) => !isStatementVisible(state, topic, item) && isStatementVisible(after, topic, item))
    .map((item) => memo(`새 진술이 기록됐다 — ${item.text}`));
  return [
    shown,
    { ...speech(topic.person, outcome.text, state, mood), cg: becameLawyered ? LAWYER_CG : undefined },
    ...(outcome.memo ? [memo(outcome.memo)] : []),
    ...(isComboNow && statement.combo
      ? [speech(topic.person, statement.combo.text, state, moodOf(topic.person, 'broken'))]
      : []),
    ...revealed,
  ];
}

export function proposalLines(state: GameState): Line[] {
  return CEO_PROPOSAL.lines.map((text) =>
    text.startsWith('"')
      ? speech('taesik', text, state, moodOf('taesik', 'pressed'))
      : { ...narration(text), cg: text.includes(ENVELOPE_WORD) ? ENVELOPE_CG : undefined },
  );
}

export function declineLines(state: GameState): Line[] {
  const knowsClient = state.ownedEvidence.includes('E36') && state.ownedEvidence.includes('E37');
  return [
    asked(knowsClient ? CEO_PROPOSAL.declineKnown : CEO_PROPOSAL.declineUnknown, state),
    memo('수첩에 최종 보고서가 열렸다.'),
  ];
}

export function endingLines(state: GameState): Line[] {
  const ending = ENDINGS.find((item) => item.id === state.ending);
  if (!ending) return [];
  const attached = attachedItems(state);
  const withheld = REPORT_ITEMS.filter((item) => !attached.includes(item.id)).map((item) => item.withheldLine);
  const accused = state.report.accused ? PERSON_BY_ID[state.report.accused]?.name ?? '' : '';
  const extras = FORMAL_ENDINGS.includes(ending.id)
    ? ENDING_EXTRAS.filter((extra) => isMet(extra.when, state)).map((extra) => extra.text)
    : [];
  const [head, ...rest] = ending.paragraphs;
  const body = [head, ...extras, ...rest].flatMap((text) =>
    text === '{보류}' ? withheld : [fill(text, state).replace('{지목}', accused)],
  );
  const cg = ENDING_CG[ending.id];
  const closing: Line[] =
    ending.id === 'truth' && isMet(TRUTH_CLOSING.when, state)
      ? [
          { kind: 'speech', speaker: `한서윤 · ${TRUTH_CLOSING.date}`, text: TRUTH_CLOSING.quote, cg: MEMORY_CG },
          ...TRUTH_CLOSING.lines.map((text) => ({ ...narration(fill(text, state)), cg: MEMORY_CG })),
        ]
      : [];
  return [
    { kind: 'title', text: ending.title, sub: '사건 기록 종결', cg },
    ...body.map((text) => ({ ...narration(text), cg })),
    ...closing,
  ];
}
