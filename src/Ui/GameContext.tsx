import { createContext, useContext } from 'react';
import type { GameState } from '../Game/Types.ts';

export interface GameContextValue {
  state: GameState;
  /** 상태를 바꾸는 순수 함수를 받아 적용하고 저장한다 */
  act: (change: (state: GameState) => GameState) => void;
  openEvidence: (evidenceId: string) => void;
}

export const GameContext = createContext<GameContextValue | null>(null);

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (!value) throw new Error('GameContext 밖에서 useGame을 호출했습니다.');
  return value;
}
