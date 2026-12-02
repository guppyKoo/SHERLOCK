import { useEffect } from 'react';
import type { Line } from './Lines.ts';

interface BacklogProps {
  lines: Line[];
  onClose: () => void;
}

function label(line: Line): string {
  if (line.kind === 'speech') return line.speaker ?? '';
  if (line.kind === 'memo') return '수첩';
  if (line.kind === 'gain') return `단서 획득 · ${line.evidenceId ?? ''}`;
  return '';
}

export function Backlog({ lines, onClose }: BacklogProps) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="지난 대사">
      <div className="pick-panel">
        <div className="viewer-bar">
          <p className="question">지난 대사</p>
          <button type="button" className="primary" onClick={onClose} autoFocus>닫기</button>
        </div>
        {lines.length === 0 ? <p className="muted">아직 지나간 대사가 없다.</p> : null}
        {lines.map((line, index) => (
          <div key={`${index}-${line.text}`} className="log-line">
            {label(line) ? <p className="tag">{label(line)}</p> : null}
            <p className="prose">{line.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
