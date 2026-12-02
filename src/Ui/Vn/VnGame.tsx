import { useCallback, useEffect, useRef, useState } from 'react';
import { EVIDENCE_TOTAL } from '../../Content/Evidence.ts';
import { PERSON_BY_ID } from '../../Content/People.ts';
import { PLACES } from '../../Content/Places.ts';
import { ENDINGS, HELPLINE } from '../../Content/Story.ts';
import { CEO_PROPOSAL, TOPIC_BY_ID } from '../../Content/Topics.ts';
import {
  advanceChapter,
  answerCeo,
  askTopic,
  markIntroShown,
  presentEvidence,
  reopenReport,
  visitPlace,
} from '../../Game/Engine.ts';
import { nextGuide } from '../../Game/Guide.ts';
import { isStatementSettled } from '../../Game/Hints.ts';
import type { GuideStep } from '../../Game/Guide.ts';
import {
  canAdvance,
  chapterOf,
  hasUnheard,
  isStatementVisible,
  judgePresentation,
  pendingAt,
  topicsFor,
  visiblePeople,
  visiblePlaces,
} from '../../Game/Selectors.ts';
import { useGame } from '../GameContext.tsx';
import { Notebook } from '../Notebook.tsx';
import type { NotebookTab } from '../Notebook.tsx';
import { Backlog } from './Backlog.tsx';
import {
  briefingLines,
  chapterIntroLines,
  declineLines,
  endingLines,
  gainLines,
  placeLines,
  presentLines,
  proposalLines,
  topicLines,
} from './Lines.ts';
import type { Line } from './Lines.ts';
import { PresentPanel } from './PresentPanel.tsx';
import { Stage } from './Stage.tsx';

type Menu = 'hub' | 'move' | 'meet' | 'talk' | 'statements';

interface Choice {
  key: string;
  label: string;
  onPick: () => void;
  hasDot?: boolean;
  note?: string;
  isPrimary?: boolean;
}

const DEFAULT_SCENE = 'eighth-floor';
const INTERVIEW_SCENE = 'meeting-room-b';
const PERSON_SCENE: Record<string, string> = { hyeonu: DEFAULT_SCENE, taesik: 'executive-office', jihye: 'cafe' };
const LOG_LIMIT = 80;
const STATEMENT_PREVIEW_LENGTH = 46;
const DETECTIVE_ID = 'hyeonu';

const preview = (text: string): string =>
  text.length > STATEMENT_PREVIEW_LENGTH ? `${text.slice(0, STATEMENT_PREVIEW_LENGTH)}…` : text;

interface VnGameProps {
  isSaving: boolean;
  isViewerOpen: boolean;
  onRestart: () => void;
}

export function VnGame({ isSaving, isViewerOpen, onRestart }: VnGameProps) {
  const { state, act, openEvidence } = useGame();
  const [queue, setQueue] = useState<Line[]>([]);
  const [log, setLog] = useState<Line[]>([]);
  const [menu, setMenu] = useState<Menu>('hub');
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [personId, setPersonId] = useState<string | null>(null);
  const [pickingFor, setPickingFor] = useState<string | null>(null);
  const [missed, setMissed] = useState<Record<string, string[]>>({});
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});
  const [notebook, setNotebook] = useState<NotebookTab | null>(null);
  const [notebookPerson, setNotebookPerson] = useState<string | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const ownedRef = useRef(state);
  const playedEndingRef = useRef<string | null>(null);

  const play = useCallback((lines: Line[]) => setQueue(lines), []);

  // 장이 바뀌면 그 장의 도입을 한 줄씩 들려준다
  useEffect(() => {
    if (state.ending !== null || state.introShown >= state.chapter) return;
    play(chapterIntroLines(state));
    setMenu('hub');
    setPlaceId(null);
    setPersonId(null);
    act(markIntroShown);
  }, [state, act, play]);

  // 어디서 얻었든 새 단서는 대사 끝에 이어 붙인다
  useEffect(() => {
    const gains = gainLines(ownedRef.current, state);
    ownedRef.current = state;
    if (gains.length > 0) setQueue((current) => [...current, ...gains]);
  }, [state]);

  useEffect(() => {
    if (state.ending === null) {
      playedEndingRef.current = null;
      return;
    }
    if (playedEndingRef.current === state.ending) return;
    playedEndingRef.current = state.ending;
    setNotebook(null);
    setPersonId(null);
    play(endingLines(state));
  }, [state, play]);

  const line = queue[0] ?? null;
  const handleNext = () => {
    if (!line) return;
    setLog((current) => [...current, line].slice(-LOG_LIMIT));
    setQueue((current) => current.slice(1));
  };

  const person = personId ? PERSON_BY_ID[personId] : undefined;
  const guide = state.ending === null ? nextGuide(state) : null;

  const goTo = (id: string) => {
    const { lines, opensPerson } = placeLines(state, id);
    setPlaceId(id);
    setPersonId(opensPerson ?? null);
    setMenu(opensPerson ? 'talk' : 'hub');
    play(lines);
    act((current) => visitPlace(current, id));
  };

  const meet = (id: string) => {
    setPersonId(id);
    setMenu('talk');
    if (id === DETECTIVE_ID) play(briefingLines(state));
  };

  const ask = (topicId: string) => {
    const topic = TOPIC_BY_ID[topicId];
    const after = askTopic(state, topicId);
    setPersonId(topic.person);
    setMenu('talk');
    play([...topicLines(after, topic), ...(topicId === CEO_PROPOSAL.after ? proposalLines(after) : [])]);
    act((current) => askTopic(current, topicId));
  };

  const present = (statementId: string, evidenceId: string) => {
    const outcome = judgePresentation(state, statementId, evidenceId);
    const after = outcome.kind === 'hit' ? presentEvidence(state, statementId, evidenceId) : state;
    setPickingFor(null);
    setMenu('talk');
    play(presentLines(state, after, statementId, evidenceId, outcome));
    if (outcome.kind === 'hit') {
      // 한 번 흔들린 말에는 앞서 통하지 않던 기록이 통할 수 있으므로 빗나간 표시를 지운다
      setMissed((current) => ({ ...current, [statementId]: [] }));
      act((current) => presentEvidence(current, statementId, evidenceId));
    } else setMissed((current) => ({ ...current, [statementId]: [...(current[statementId] ?? []), evidenceId] }));
  };

  const follow = (step: GuideStep) => {
    if (step.kind === 'read') openEvidence(step.evidenceId);
    if (step.kind === 'place') goTo(step.placeId);
    if (step.kind === 'ask') ask(step.topicId);
    if (step.kind === 'present') {
      setPersonId(step.personId);
      setMenu('statements');
    }
    if (step.kind === 'deduce') setNotebook('deduction');
    if (step.kind === 'ceo') meet('taesik');
    if (step.kind === 'report') setNotebook('report');
    if (step.kind === 'advance') act(advanceChapter);
  };

  const followChoice = (step: GuideStep): Choice => ({
    key: 'follow',
    label: '▶ 이야기를 따라간다',
    isPrimary: true,
    onPick: () => follow(step),
  });

  const leave = (): Choice => ({
    key: 'leave',
    label: '돌아간다',
    onPick: () => {
      setPersonId(null);
      setMenu('hub');
    },
  });

  const hubChoices = (): Choice[] => [
    ...(guide ? [followChoice(guide)] : []),
    { key: 'move', label: '이동한다', onPick: () => setMenu('move') },
    { key: 'meet', label: '사람을 만난다', onPick: () => setMenu('meet') },
    { key: 'notebook', label: '수첩을 편다', onPick: () => setNotebook('evidence') },
    ...(canAdvance(state) && guide?.kind !== 'advance'
      ? [{ key: 'advance', label: '다음 장으로 넘어간다', onPick: () => act(advanceChapter) }]
      : []),
  ];

  const moveChoices = (): Choice[] => [
    ...visiblePlaces(state).map((place) => ({
      key: place.id,
      label: place.name,
      hasDot: pendingAt(state, place.id).length > 0,
      onPick: () => goTo(place.id),
    })),
    leave(),
  ];

  const meetChoices = (): Choice[] => [
    ...visiblePeople(state).map((item) => ({
      key: item.id,
      label: `${item.name} · ${item.role}`,
      hasDot: hasUnheard(state, item.id),
      onPick: () => meet(item.id),
    })),
    leave(),
  ];

  const heardStatements = (id: string) =>
    topicsFor(state, id)
      .filter((topic) => state.heardTopics.includes(topic.id))
      .flatMap((topic) => topic.statements.filter((statement) => isStatementVisible(state, topic, statement)));

  const talkChoices = (id: string): Choice[] => {
    const unheard = topicsFor(state, id).filter((topic) => !state.heardTopics.includes(topic.id));
    const isProposalOpen =
      id === 'taesik' && state.heardTopics.includes(CEO_PROPOSAL.after) && state.ceoMeeting === 'none';
    return [
      ...(guide ? [followChoice(guide)] : []),
      ...unheard.map((topic) => ({ key: topic.id, label: topic.question, onPick: () => ask(topic.id) })),
      ...(heardStatements(id).length > 0
        ? [{ key: 'present', label: '진술에 증거를 내민다', onPick: () => setMenu('statements') }]
        : []),
      ...(isProposalOpen
        ? [
            { key: 'accept', label: '봉투를 받는다', onPick: () => act((current) => answerCeo(current, 'accepted')) },
            {
              key: 'decline',
              label: '거절한다',
              onPick: () => {
                play(declineLines(state));
                act((current) => answerCeo(current, 'declined'));
              },
            },
          ]
        : []),
      leave(),
    ];
  };

  const statementChoices = (id: string): Choice[] => [
    ...heardStatements(id).map((statement) => ({
      key: statement.id,
      label: preview(statement.text),
      note: isStatementSettled(state, statement.id) ? '더 내밀 것 없음' : undefined,
      onPick: () => setPickingFor(statement.id),
    })),
    { key: 'back', label: '그만둔다', onPick: () => setMenu('talk') },
  ];

  const endingChoices = (): Choice[] => [
    { key: 'reopen', label: '결정 직전으로 돌아간다', isPrimary: true, onPick: () => act(reopenReport) },
    isResetting
      ? { key: 'reset', label: '기록을 지우고 처음부터', onPick: onRestart }
      : { key: 'ask-reset', label: '처음부터', onPick: () => setIsResetting(true) },
  ];

  let choices: Choice[];
  let prompt: string;
  if (state.ending !== null) {
    choices = endingChoices();
    prompt = `사건 기록 종결 · 본 결말 ${state.seenEndings.length} / ${ENDINGS.length}\n${HELPLINE}`;
  } else if (menu === 'move') {
    choices = moveChoices();
    prompt = '어디로 갈까.';
  } else if (menu === 'meet') {
    choices = meetChoices();
    prompt = '누구를 만날까.';
  } else if (menu === 'statements' && personId) {
    choices = statementChoices(personId);
    prompt = guide?.kind === 'present' && guide.personId === personId ? guide.hint : '어느 말에 증거를 내밀까.';
  } else if (menu === 'talk' && personId) {
    choices = talkChoices(personId);
    prompt = guide ? guide.hint : `${person?.name ?? ''} — ${person?.blurb ?? ''}`;
  } else {
    choices = hubChoices();
    prompt = guide?.hint ?? chapterOf(state).gateHint;
  }

  const chapter = chapterOf(state);
  const placeScene = PLACES.find((place) => place.id === placeId)?.scene;
  const scene = personId ? PERSON_SCENE[personId] ?? INTERVIEW_SCENE : placeScene ?? (placeId ? undefined : DEFAULT_SCENE);
  const isBlocked = isViewerOpen || notebook !== null || pickingFor !== null || isLogOpen;

  return (
    <>
      <Stage
        scene={scene}
        personId={personId ?? undefined}
        line={line}
        prompt={prompt}
        onNext={handleNext}
        onOpenEvidence={openEvidence}
        isBlocked={isBlocked}
      >
        {choices.map((choice) => (
          <button
            key={choice.key}
            type="button"
            className={choice.isPrimary ? 'choice primary' : 'choice'}
            onClick={choice.onPick}
          >
            <span>{choice.label}</span>
            {choice.note ? <span className="choice-note">{choice.note}</span> : null}
            {choice.hasDot ? <span className="dot" aria-label="새로 확인할 것이 있음" /> : null}
          </button>
        ))}
      </Stage>
      <header className="hud">
        <div>
          <p className="eyebrow">CHAPTER {String(chapter.number).padStart(2, '0')}</p>
          <p className="hud-title">{chapter.title}</p>
        </div>
        <div className="hud-side">
          <span className="muted">
            {state.playerName} · 증거 {state.ownedEvidence.length} / {EVIDENCE_TOTAL} · {isSaving ? '저장됨' : '저장되지 않음'}
          </span>
          <button type="button" onClick={() => setNotebook('evidence')}>수첩</button>
          <button type="button" onClick={() => setIsLogOpen(true)}>지난 대사</button>
          {isResetting && state.ending === null ? (
            <>
              <button type="button" onClick={onRestart}>기록을 지운다</button>
              <button type="button" onClick={() => setIsResetting(false)}>취소</button>
            </>
          ) : null}
          {!isResetting ? (
            <button type="button" className="ghost" onClick={() => setIsResetting(true)}>처음부터</button>
          ) : null}
        </div>
      </header>
      {pickingFor ? (
        <PresentPanel
          key={pickingFor}
          statementId={pickingFor}
          missed={missed[pickingFor] ?? []}
          hintLevel={hintLevels[pickingFor] ?? 0}
          onHint={() => setHintLevels((current) => ({ ...current, [pickingFor]: (current[pickingFor] ?? 0) + 1 }))}
          onPresent={(evidenceId) => present(pickingFor, evidenceId)}
          onClose={() => setPickingFor(null)}
        />
      ) : null}
      {notebook ? (
        <Notebook
          tab={notebook}
          personId={notebookPerson}
          onTab={setNotebook}
          onPerson={setNotebookPerson}
          onClose={() => setNotebook(null)}
        />
      ) : null}
      {isLogOpen ? <Backlog lines={log} onClose={() => setIsLogOpen(false)} /> : null}
    </>
  );
}
