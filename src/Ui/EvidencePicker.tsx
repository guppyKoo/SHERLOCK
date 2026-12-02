import { EVIDENCE } from '../Content/Evidence.ts';
import { useGame } from './GameContext.tsx';

interface EvidencePickerProps {
  selected: string[];
  onPick: (evidenceId: string) => void;
}

export function EvidencePicker({ selected, onPick }: EvidencePickerProps) {
  const { state } = useGame();
  const owned = EVIDENCE.filter((item) => state.ownedEvidence.includes(item.id));
  return (
    <div className="picker">
      {owned.map((item) => (
        <button
          key={item.id}
          type="button"
          className={selected.includes(item.id) ? 'chip active' : 'chip'}
          aria-pressed={selected.includes(item.id)}
          onClick={() => onPick(item.id)}
        >
          {item.id} · {item.title}
        </button>
      ))}
    </div>
  );
}
