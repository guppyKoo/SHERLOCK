import { useEffect, useState } from 'react';
import { EVIDENCE } from '../../Content/Evidence.ts';
import type { Evidence } from '../../Content/Model.ts';
import { PERSON_BY_ID } from '../../Content/People.ts';
import { STATEMENT_BY_ID } from '../../Content/Topics.ts';
import { viewEvidence } from '../../Game/Engine.ts';
import { HINT_LEVELS, presentHint, relatedEvidenceIds } from '../../Game/Hints.ts';
import { isPresented } from '../../Game/Selectors.ts';
import { evidenceImage } from '../Assets.ts';
import { EvidenceDoc } from '../EvidenceTab.tsx';
import { useGame } from '../GameContext.tsx';
import { fill } from '../Text.tsx';

interface PresentPanelProps {
  statementId: string;
  /** 이 진술에 내밀었다가 빗나간 증거 */
  missed: string[];
  /** 지금까지 연 힌트 단계. 0이면 아직 열지 않았다. */
  hintLevel: number;
  onHint: () => void;
  onPresent: (evidenceId: string) => void;
  onClose: () => void;
}

interface CardProps {
  evidence: Evidence;
  badge: string | null;
  isSelected: boolean;
  isHinted: boolean;
  onSelect: () => void;
}

function Card({ evidence, badge, isSelected, isHinted, onSelect }: CardProps) {
  const image = evidenceImage(evidence.id);
  const className = ['ev-card', isSelected ? 'active' : '', isHinted ? 'hinted' : '', badge ? 'used' : '']
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={className} aria-pressed={isSelected} onClick={onSelect}>
      {image ? <img src={image} alt="" loading="lazy" /> : <span className="ev-thumb-empty" />}
      <span className="ev-card-text">
        <span className="ev-card-title">{evidence.id} · {evidence.title}</span>
        <span className="ev-card-scope">{evidence.scope}</span>
        {badge ? <span className="ev-badge">{badge}</span> : null}
      </span>
    </button>
  );
}

export function PresentPanel({ statementId, missed, hintLevel, onHint, onPresent, onClose }: PresentPanelProps) {
  const { state, act } = useGame();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { statement, topic } = STATEMENT_BY_ID[statementId];
  const person = PERSON_BY_ID[topic.person];
  const owned = EVIDENCE.filter((item) => state.ownedEvidence.includes(item.id));
  const relatedIds = relatedEvidenceIds(state, topic.person);
  const related = owned.filter((item) => relatedIds.includes(item.id));
  const others = owned.filter((item) => !relatedIds.includes(item.id));
  const hint = hintLevel > 0 ? presentHint(state, statementId, hintLevel) : null;
  const canHintMore = hintLevel < HINT_LEVELS && (hint === null || hint.status === 'ready');

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    if (selectedId) act((current) => viewEvidence(current, selectedId));
  }, [act, selectedId]);

  const badgeOf = (id: string): string | null => {
    if (isPresented(state, statementId, id)) return '이미 통한 기록';
    return missed.includes(id) ? '통하지 않았다' : null;
  };

  const renderGroup = (title: string, items: Evidence[]) =>
    items.length > 0 ? (
      <section>
        <p className="tag">{title}</p>
        <div className="ev-list">
          {items.map((item) => (
            <Card
              key={item.id}
              evidence={item}
              badge={badgeOf(item.id)}
              isSelected={item.id === selectedId}
              isHinted={hint?.evidenceId === item.id}
              onSelect={() => setSelectedId(item.id)}
            />
          ))}
        </div>
      </section>
    ) : null;

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="내밀 증거 고르기">
      <div className="present">
        <header className="present-head">
          <div>
            <p className="tag">{person.name}의 말</p>
            <p className="present-quote">{fill(statement.text, state.playerName)}</p>
          </div>
          <button type="button" onClick={onClose}>그만둔다</button>
        </header>
        <div className="present-hint">
          {hint ? <p className="memo" role="status">힌트 {hintLevel} / {HINT_LEVELS} — {hint.text}</p> : null}
          {canHintMore ? (
            <button type="button" className="chip" onClick={onHint}>
              {hintLevel === 0 ? '힌트 보기' : '힌트 더 보기'}
            </button>
          ) : null}
        </div>
        <div className="present-body">
          <div className="present-list">
            {renderGroup(`${person.name} 관련 기록`, related)}
            {renderGroup('그 밖의 기록', others)}
          </div>
          <div className="present-preview">
            {selectedId ? (
              <>
                <button
                  type="button"
                  className="primary present-go"
                  disabled={isPresented(state, statementId, selectedId)}
                  onClick={() => onPresent(selectedId)}
                >
                  이 기록을 내민다
                </button>
                <EvidenceDoc key={selectedId} evidenceId={selectedId} />
              </>
            ) : (
              <p className="muted">기록을 고르면 여기서 읽어 보고 내밀 수 있다.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
