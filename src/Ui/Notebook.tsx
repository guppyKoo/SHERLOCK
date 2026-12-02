import { useEffect } from 'react';
import { isReportOpen } from '../Game/Selectors.ts';
import { DeductionTab } from './DeductionTab.tsx';
import { EvidenceTab } from './EvidenceTab.tsx';
import { useGame } from './GameContext.tsx';
import { PeopleTab } from './PeopleTab.tsx';
import { ReportTab } from './ReportTab.tsx';

export type NotebookTab = 'evidence' | 'people' | 'deduction' | 'report';

const TABS: { id: NotebookTab; label: string }[] = [
  { id: 'evidence', label: '증거' },
  { id: 'people', label: '진술' },
  { id: 'deduction', label: '추론' },
  { id: 'report', label: '보고서' },
];

interface NotebookProps {
  tab: NotebookTab;
  personId: string | null;
  onTab: (tab: NotebookTab) => void;
  onPerson: (personId: string) => void;
  onClose: () => void;
}

export function Notebook({ tab, personId, onTab, onPerson, onClose }: NotebookProps) {
  const { state } = useGame();
  const tabs = TABS.filter((item) => item.id !== 'report' || isReportOpen(state));
  const active = tabs.some((item) => item.id === tab) ? tab : 'evidence';

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="notebook" role="dialog" aria-modal="true" aria-label="탐정 수첩">
      <div className="notebook-panel">
        <header className="notebook-bar">
          <nav className="tabs" aria-label="수첩 갈피">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                className={item.id === active ? 'tab active' : 'tab'}
                aria-current={item.id === active ? 'page' : undefined}
                onClick={() => onTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <button type="button" className="primary" onClick={onClose}>수첩을 덮는다</button>
        </header>
        <div className="notebook-body">
          {active === 'evidence' ? <EvidenceTab /> : null}
          {active === 'people' ? <PeopleTab selectedId={personId} onSelect={onPerson} /> : null}
          {active === 'deduction' ? <DeductionTab /> : null}
          {active === 'report' ? <ReportTab /> : null}
        </div>
      </div>
    </div>
  );
}
