import { useState } from 'react';
import { EVIDENCE_BY_ID } from '../Content/Evidence.ts';
import type { Person, Statement, Topic } from '../Content/Model.ts';
import { VICTIM } from '../Content/People.ts';
import { CHAPTERS } from '../Content/Story.ts';
import { CEO_PROPOSAL } from '../Content/Topics.ts';
import { answerCeo, askTopic, presentEvidence } from '../Game/Engine.ts';
import type { PresentOutcome } from '../Game/Selectors.ts';
import {
  hasUnheard,
  isPresented,
  isStatementVisible,
  judgePresentation,
  topicsFor,
  visiblePeople,
} from '../Game/Selectors.ts';
import { portraitImage } from './Assets.ts';
import { EvidencePicker } from './EvidencePicker.tsx';
import { useGame } from './GameContext.tsx';
import { fill } from './Text.tsx';

interface LastPresent {
  statementId: string;
  evidenceId: string;
  outcome: PresentOutcome;
}

interface StatementCardProps {
  statement: Statement;
  last: LastPresent | null;
  onPresent: (statementId: string, evidenceId: string) => void;
}

function StatementCard({ statement, last, onPresent }: StatementCardProps) {
  const { state } = useGame();
  const [isPicking, setIsPicking] = useState(false);
  const hits = statement.rebuttals.filter((item) => isPresented(state, statement.id, item.evidence));
  const isComboMet =
    statement.combo !== undefined &&
    statement.combo.evidences.every((id) => isPresented(state, statement.id, id));
  const miss = last && last.statementId === statement.id && last.outcome.kind === 'miss' ? last : null;

  return (
    <article className={hits.length > 0 ? 'statement revised' : 'statement'}>
      <p className="prose">{fill(statement.text, state.playerName)}</p>
      {hits.map((hit) => (
        <div key={hit.evidence} className="reply">
          <p className="tag">{hit.evidence} · {EVIDENCE_BY_ID[hit.evidence].title} 제시</p>
          <p className="prose">{fill(hit.text, state.playerName)}</p>
          {hit.memo ? <p className="memo">메모 — {hit.memo}</p> : null}
        </div>
      ))}
      {isComboMet && statement.combo ? (
        <div className="reply"><p className="prose">{statement.combo.text}</p></div>
      ) : null}
      {miss && miss.outcome.kind === 'miss' ? (
        <div className="reply miss" role="status">
          <p className="tag">{miss.evidenceId} · {EVIDENCE_BY_ID[miss.evidenceId].title} 제시</p>
          <p className="memo">메모 — {miss.outcome.scope}</p>
          <p className="prose">{miss.outcome.reply}</p>
        </div>
      ) : null}
      <button type="button" onClick={() => setIsPicking((value) => !value)} aria-expanded={isPicking}>
        {isPicking ? '닫기' : '증거 제시'}
      </button>
      {isPicking ? (
        <EvidencePicker
          selected={[]}
          onPick={(evidenceId) => {
            onPresent(statement.id, evidenceId);
            setIsPicking(false);
          }}
        />
      ) : null}
    </article>
  );
}

function Briefings() {
  const { state } = useGame();
  const shown = CHAPTERS.filter((chapter) => chapter.number <= state.chapter).reverse();
  return (
    <>
      {shown.map((chapter) => (
        <article key={chapter.number} className="statement">
          <p className="tag">{chapter.number}장 · {chapter.title}</p>
          <p className="prose">{chapter.briefing}</p>
        </article>
      ))}
    </>
  );
}

function CeoProposal() {
  const { state, act } = useGame();
  if (!state.heardTopics.includes(CEO_PROPOSAL.after)) return null;
  const knowsClient = state.ownedEvidence.includes('E36') && state.ownedEvidence.includes('E37');
  return (
    <article className="statement proposal">
      {CEO_PROPOSAL.lines.map((line) => <p key={line} className="prose">{line}</p>)}
      {state.ceoMeeting === 'none' ? (
        <div className="row">
          <button type="button" onClick={() => act((current) => answerCeo(current, 'accepted'))}>받아들인다</button>
          <button type="button" className="primary" onClick={() => act((current) => answerCeo(current, 'declined'))}>
            거절한다
          </button>
        </div>
      ) : null}
      {state.ceoMeeting === 'declined' ? (
        <div className="reply">
          <p className="prose">{knowsClient ? CEO_PROPOSAL.declineKnown : CEO_PROPOSAL.declineUnknown}</p>
          <p className="memo">보고서 탭이 열렸다.</p>
        </div>
      ) : null}
    </article>
  );
}

interface InterviewProps {
  person: Person;
}

function Interview({ person }: InterviewProps) {
  const { state, act } = useGame();
  const [last, setLast] = useState<LastPresent | null>(null);
  const topics = topicsFor(state, person.id);
  const heard = topics.filter((topic) => state.heardTopics.includes(topic.id));
  const unheard = topics.filter((topic) => !state.heardTopics.includes(topic.id));
  const portrait = portraitImage(person.portrait);

  const handlePresent = (statementId: string, evidenceId: string) => {
    const outcome = judgePresentation(state, statementId, evidenceId);
    setLast({ statementId, evidenceId, outcome });
    if (outcome.kind === 'hit') act((current) => presentEvidence(current, statementId, evidenceId));
  };

  const renderTopic = (topic: Topic) => (
    <section key={topic.id} className="topic">
      <p className="question">{topic.question}</p>
      {topic.note ? <p className="muted">{topic.note}</p> : null}
      {topic.statements
        .filter((statement) => isStatementVisible(state, topic, statement))
        .map((statement) => (
          <StatementCard key={statement.id} statement={statement} last={last} onPresent={handlePresent} />
        ))}
      {topic.memo ? <p className="memo">메모 — {topic.memo}</p> : null}
    </section>
  );

  return (
    <section className="detail" aria-live="polite">
      <header className="person-head">
        {portrait ? <img className="portrait" src={portrait} alt="" loading="lazy" /> : null}
        <div>
          <h2>{person.name}</h2>
          <p className="muted">{person.role}</p>
          <p className="prose">{person.blurb}</p>
        </div>
      </header>
      {person.id === 'hyeonu' ? <Briefings /> : null}
      {unheard.length > 0 ? (
        <div className="questions">
          <p className="tag">물어볼 것</p>
          {unheard.map((topic) => (
            <button key={topic.id} type="button" className="item" onClick={() => act((current) => askTopic(current, topic.id))}>
              {topic.question}
            </button>
          ))}
        </div>
      ) : null}
      {[...heard].reverse().map(renderTopic)}
      {person.id === 'taesik' ? <CeoProposal /> : null}
    </section>
  );
}

function VictimProfile() {
  const portrait = portraitImage(VICTIM.portrait);
  return (
    <section className="detail">
      <header className="person-head">
        {portrait ? <img className="portrait" src={portrait} alt="" loading="lazy" /> : null}
        <div>
          <h2>{VICTIM.name}</h2>
          <p className="muted">{VICTIM.role}</p>
          <p className="prose">{VICTIM.blurb}</p>
        </div>
      </header>
    </section>
  );
}

interface PeopleTabProps {
  selectedId: string | null;
  onSelect: (personId: string) => void;
}

const VICTIM_ID = 'seoyun';

export function PeopleTab({ selectedId, onSelect }: PeopleTabProps) {
  const { state } = useGame();
  const people = visiblePeople(state);
  const selected = people.find((person) => person.id === selectedId) ?? null;

  return (
    <div className="split">
      <nav className="list" aria-label="인물">
        <button type="button" className={selectedId === VICTIM_ID ? 'item active' : 'item'} onClick={() => onSelect(VICTIM_ID)}>
          <span>{VICTIM.name} <small>{VICTIM.role}</small></span>
        </button>
        {people.map((person) => (
          <button
            key={person.id}
            type="button"
            className={person.id === selectedId ? 'item active' : 'item'}
            onClick={() => onSelect(person.id)}
          >
            <span>{person.name} <small>{person.role}</small></span>
            {hasUnheard(state, person.id) ? <span className="dot" aria-label="물어볼 것이 있음" /> : null}
          </button>
        ))}
      </nav>
      {selectedId === VICTIM_ID ? <VictimProfile /> : null}
      {selected ? <Interview key={selected.id} person={selected} /> : null}
      {!selected && selectedId !== VICTIM_ID ? (
        <section className="detail"><p className="muted">만날 사람을 고른다.</p></section>
      ) : null}
    </div>
  );
}
