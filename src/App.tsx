import { useCallback, useMemo, useRef, useState } from 'react';
import { newGame } from './Game/Engine.ts';
import { browserStorage, clearGame, loadGame, saveGame } from './Game/Save.ts';
import type { GameState } from './Game/Types.ts';
import { EvidenceViewer } from './Ui/EvidenceTab.tsx';
import { GameContext } from './Ui/GameContext.tsx';
import type { GameContextValue } from './Ui/GameContext.tsx';
import { StartScreen } from './Ui/StartScreen.tsx';
import { VnGame } from './Ui/Vn/VnGame.tsx';

const BROKEN_NOTICE = '이전 기록을 읽을 수 없어 따로 보관했습니다. 새 기록으로 시작합니다.';
const UNSAVED_NOTICE = '이 브라우저에서는 기록이 저장되지 않습니다.';

export function App() {
  const storage = useMemo(browserStorage, []);
  const initial = useMemo(() => loadGame(storage), [storage]);
  const [saved, setSaved] = useState<GameState | null>(initial.status === 'ok' ? initial.state : null);
  const [state, setState] = useState<GameState | null>(null);
  const [isSaving, setIsSaving] = useState(initial.status !== 'unavailable');
  const [viewingId, setViewingId] = useState<string | null>(null);
  const stateRef = useRef<GameState | null>(null);
  stateRef.current = state;

  const commit = useCallback(
    (next: GameState) => {
      stateRef.current = next;
      setState(next);
      setIsSaving(saveGame(storage, next));
    },
    [storage],
  );

  const act = useCallback(
    (change: (current: GameState) => GameState) => {
      const current = stateRef.current;
      if (!current) return;
      const next = change(current);
      if (next === current) return;
      commit(next);
    },
    [commit],
  );

  const context = useMemo<GameContextValue | null>(
    () => (state ? { state, act, openEvidence: setViewingId } : null),
    [state, act],
  );

  const handleRestart = () => {
    clearGame(storage);
    stateRef.current = null;
    setSaved(null);
    setState(null);
    setViewingId(null);
  };

  if (!state || !context) {
    const notice = initial.status === 'broken' ? BROKEN_NOTICE : initial.status === 'unavailable' ? UNSAVED_NOTICE : null;
    return (
      <StartScreen
        canContinue={saved !== null}
        notice={notice}
        onStart={(name) => commit(newGame(name))}
        onContinue={() => saved && commit(saved)}
      />
    );
  }

  return (
    <GameContext.Provider value={context}>
      <VnGame isSaving={isSaving} isViewerOpen={viewingId !== null} onRestart={handleRestart} />
      {viewingId ? <EvidenceViewer key={viewingId} evidenceId={viewingId} onClose={() => setViewingId(null)} /> : null}
    </GameContext.Provider>
  );
}
