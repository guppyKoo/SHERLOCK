import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { PERSON_BY_ID, VICTIM } from '../../Content/People.ts';
import { eventImage, interfaceImage, sceneImage, spriteImage } from '../Assets.ts';
import { moodOf } from './Moods.ts';
import type { Line } from './Lines.ts';

const TYPE_INTERVAL_MS = 16;
const TYPE_STEP = 2;

function spriteFor(personId: string | undefined, mood: string | undefined): string | undefined {
  if (!personId) return undefined;
  const portrait = personId === 'seoyun' ? VICTIM.portrait : PERSON_BY_ID[personId]?.portrait;
  return spriteImage(portrait, mood, moodOf(personId, 'base'));
}

/** 마지막으로 지은 표정을 다음 대사와 선택지에서도 유지한다 */
function useHeldMood(personId: string | undefined, mood: string | undefined): string | undefined {
  const [held, setHeld] = useState<{ personId: string; mood: string } | null>(null);
  useEffect(() => {
    if (personId && mood) setHeld({ personId, mood });
  }, [personId, mood]);
  if (mood) return mood;
  return held && held.personId === personId ? held.mood : undefined;
}

function useTypewriter(text: string, isEnabled: boolean): { shown: string; isDone: boolean; finish: () => void } {
  const [length, setLength] = useState(isEnabled ? 0 : text.length);

  useEffect(() => {
    setLength(isEnabled ? 0 : text.length);
    if (!isEnabled) return undefined;
    const timer = window.setInterval(() => {
      setLength((current) => {
        if (current >= text.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + TYPE_STEP;
      });
    }, TYPE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [text, isEnabled]);

  return { shown: text.slice(0, length), isDone: length >= text.length, finish: () => setLength(text.length) };
}

interface StageProps {
  scene: string | undefined;
  personId: string | undefined;
  line: Line | null;
  /** 대사가 없을 때 대사창에 띄울 안내 */
  prompt: string;
  onNext: () => void;
  onOpenEvidence: (evidenceId: string) => void;
  isBlocked: boolean;
  children?: ReactNode;
}

export function Stage({ scene, personId, line, prompt, onNext, onOpenEvidence, isBlocked, children }: StageProps) {
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const text = line ? line.text : prompt;
  const { shown, isDone, finish } = useTypewriter(text, Boolean(line) && line?.kind !== 'title' && !prefersReducedMotion);
  const cut = eventImage(line?.cg) ?? interfaceImage(line?.card);
  const background = cut ?? sceneImage(line?.scene ?? scene);
  const shownPerson = line?.personId ?? personId;
  const mood = useHeldMood(shownPerson, line?.personId ? line.mood : undefined);
  const standing = cut ? undefined : spriteFor(shownPerson, mood);
  const standingName = PERSON_BY_ID[shownPerson ?? '']?.name;

  const handleAdvance = () => {
    if (!line) return;
    if (!isDone) finish();
    else onNext();
  };

  useEffect(() => {
    if (!line || isBlocked) return undefined;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (event.target instanceof HTMLElement && ['BUTTON', 'SELECT', 'INPUT'].includes(event.target.tagName)) return;
      event.preventDefault();
      handleAdvance();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  return (
    <div className={standing ? 'stage has-person' : 'stage'}>
      {background ? <img key={background} className="stage-bg" src={background} alt="" /> : <div className="stage-bg plain" />}
      <div className={cut ? 'stage-shade light' : 'stage-shade'} />
      {standing ? (
        <img className="stage-person" src={standing} alt={standingName ?? ''} />
      ) : null}
      {line?.kind === 'title' ? (
        <button type="button" className="title-card" onClick={onNext}>
          <span className="eyebrow">{line.sub}</span>
          <span className="title-text">{line.text}</span>
          <span className="next-mark">▼</span>
        </button>
      ) : null}
      {!line ? <div className="choices">{children}</div> : null}
      {line?.kind !== 'title' ? (
        <div className={`dialogue ${line?.kind ?? 'idle'}`}>
          {line?.speaker ? <p className="speaker-name">{line.speaker}</p> : null}
          {line?.kind === 'memo' ? <p className="speaker-name memo-name">수첩</p> : null}
          {line?.kind === 'gain' ? <p className="speaker-name memo-name">단서 획득 · {line.evidenceId}</p> : null}
          {line ? (
            <button type="button" className="dialogue-text" onClick={handleAdvance} aria-live="polite">
              {shown}
              <span className={isDone ? 'next-mark' : 'next-mark hidden'}>▼</span>
            </button>
          ) : (
            <p className="dialogue-prompt">{prompt}</p>
          )}
          {line?.kind === 'gain' && line.evidenceId ? (
            <button type="button" className="chip" onClick={() => onOpenEvidence(line.evidenceId as string)}>
              지금 읽어 본다
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
