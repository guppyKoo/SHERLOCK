import { useEffect, useState } from 'react';
import { CHATS } from '../Content/Chats.ts';
import { EVIDENCE, EVIDENCE_BY_ID, EVIDENCE_TOTAL } from '../Content/Evidence.ts';
import { viewEvidence } from '../Game/Engine.ts';
import { evidenceImage } from './Assets.ts';
import { useGame } from './GameContext.tsx';
import { DocText, fill } from './Text.tsx';

interface EvidenceDocProps {
  evidenceId: string;
}

function ChatDoc({ evidenceId }: EvidenceDocProps) {
  return (
    <div className="chat">
      {CHATS[evidenceId].map((line, index) => {
        if (line.kind === 'date') return <p key={index} className="chat-date">{line.text}</p>;
        if (line.kind === 'note') return <p key={index} className="chat-note">{line.text}</p>;
        return (
          <div key={index} className={`bubble-row ${line.side}`}>
            <p className="bubble"><span className="from">{line.from}</span>{line.text}</p>
          </div>
        );
      })}
    </div>
  );
}

export function EvidenceDoc({ evidenceId }: EvidenceDocProps) {
  const { state } = useGame();
  const evidence = EVIDENCE_BY_ID[evidenceId];
  const image = evidenceImage(evidenceId);
  const hasChat = Boolean(CHATS[evidenceId]);
  // 메신저형은 발신자가 구분되는 텍스트를 먼저 보여 준다
  const [isImage, setIsImage] = useState(Boolean(image) && !hasChat);

  return (
    <article className="doc">
      <header>
        <span className="tag">{evidence.id}</span>
        <h3>{evidence.title}</h3>
        {image ? (
          <button type="button" className="ghost" onClick={() => setIsImage((value) => !value)}>
            {isImage ? '글로 보기' : '원본 보기'}
          </button>
        ) : null}
      </header>
      {isImage && image ? (
        <img src={image} alt={`${evidence.title} 원본. 같은 내용을 '글로 보기'에서 읽을 수 있다.`} />
      ) : hasChat ? (
        <ChatDoc evidenceId={evidenceId} />
      ) : (
        <DocText body={fill(evidence.body, state.playerName)} />
      )}
      <footer className="memo">확인 범위 — {evidence.scope}</footer>
    </article>
  );
}

interface EvidenceViewerProps {
  evidenceId: string;
  onClose: () => void;
}

export function EvidenceViewer({ evidenceId, onClose }: EvidenceViewerProps) {
  const { state, act } = useGame();
  const [compareId, setCompareId] = useState('');
  const others = EVIDENCE.filter((item) => state.ownedEvidence.includes(item.id) && item.id !== evidenceId);

  useEffect(() => {
    act((current) => viewEvidence(current, evidenceId));
  }, [act, evidenceId]);

  useEffect(() => {
    if (compareId) act((current) => viewEvidence(current, compareId));
  }, [act, compareId]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={EVIDENCE_BY_ID[evidenceId].title}>
      <div className="viewer">
        <div className="viewer-bar">
          <label>
            나란히 볼 문서{' '}
            <select value={compareId} onChange={(event) => setCompareId(event.target.value)}>
              <option value="">없음</option>
              {others.map((item) => <option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}
            </select>
          </label>
          <button type="button" className="primary" onClick={onClose} autoFocus>닫기</button>
        </div>
        <div className={compareId ? 'docs two' : 'docs'}>
          <EvidenceDoc key={evidenceId} evidenceId={evidenceId} />
          {compareId ? <EvidenceDoc key={compareId} evidenceId={compareId} /> : null}
        </div>
      </div>
    </div>
  );
}

export function EvidenceTab() {
  const { state, openEvidence } = useGame();
  const owned = EVIDENCE.filter((item) => state.ownedEvidence.includes(item.id));
  return (
    <section className="detail wide">
      <h2>증거 <small>{owned.length} / {EVIDENCE_TOTAL}</small></h2>
      <div className="grid">
        {owned.map((item) => (
          <button key={item.id} type="button" className="card" onClick={() => openEvidence(item.id)}>
            <span className="tag">{item.id}</span>
            <span>{item.title}</span>
            {state.viewedEvidence.includes(item.id) ? null : <span className="dot" aria-label="읽지 않음" />}
          </button>
        ))}
      </div>
    </section>
  );
}
