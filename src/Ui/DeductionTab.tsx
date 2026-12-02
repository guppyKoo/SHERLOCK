import { useState } from 'react';
import { EVIDENCE_BY_ID } from '../Content/Evidence.ts';
import type { Deduction } from '../Content/Model.ts';
import { solveDeduction } from '../Game/Engine.ts';
import type { DeductionResult } from '../Game/Selectors.ts';
import { judgeDeduction, visibleDeductions } from '../Game/Selectors.ts';
import { DEDUCTION_SIZE } from '../Game/Types.ts';
import { EvidencePicker } from './EvidencePicker.tsx';
import { useGame } from './GameContext.tsx';

interface DeductionCardProps {
  deduction: Deduction;
}

function DeductionCard({ deduction }: DeductionCardProps) {
  const { state, act, openEvidence } = useGame();
  const [picked, setPicked] = useState<string[]>([]);
  const [result, setResult] = useState<DeductionResult | null>(null);
  const isSolved = state.solvedDeductions.includes(deduction.id);

  const handlePick = (evidenceId: string) => {
    setResult(null);
    setPicked((current) => {
      if (current.includes(evidenceId)) return current.filter((id) => id !== evidenceId);
      return current.length >= DEDUCTION_SIZE ? current : [...current, evidenceId];
    });
  };

  const handleConfirm = () => {
    const judged = judgeDeduction(deduction.id, picked);
    setResult(judged);
    if (judged.correct) act((current) => solveDeduction(current, deduction.id, picked));
  };

  if (isSolved) {
    return (
      <article className="statement revised">
        <p className="question">{deduction.question}</p>
        <p className="prose">{deduction.conclusion}</p>
        <div className="row">
          {deduction.answer.map((id) => (
            <button key={id} type="button" className="chip" onClick={() => openEvidence(id)}>
              {id} · {EVIDENCE_BY_ID[id].title}
            </button>
          ))}
        </div>
      </article>
    );
  }

  return (
    <article className="statement">
      <p className="question">{deduction.question}</p>
      <p className="muted">이 질문에 답하는 자료 {DEDUCTION_SIZE}건을 고른다. ({picked.length}/{DEDUCTION_SIZE})</p>
      <EvidencePicker selected={picked} onPick={handlePick} />
      <div className="row">
        <button type="button" className="primary" disabled={picked.length !== DEDUCTION_SIZE} onClick={handleConfirm}>
          추론 확정
        </button>
        <button type="button" onClick={() => { setPicked([]); setResult(null); }}>초기화</button>
      </div>
      {result && !result.correct ? (
        <div className="reply miss" role="status">
          <p className="prose">선택한 자료 가운데 {result.overlap}건이 이 질문과 맞물립니다.</p>
          {result.hints.map((hint) => <p key={hint} className="memo">메모 — {hint}</p>)}
        </div>
      ) : null}
    </article>
  );
}

export function DeductionTab() {
  const { state } = useGame();
  const deductions = visibleDeductions(state);
  return (
    <section className="detail wide">
      <h2>추론</h2>
      {deductions.length === 0 ? <p className="muted">아직 세울 수 있는 질문이 없다.</p> : null}
      {[...deductions].reverse().map((deduction) => <DeductionCard key={deduction.id} deduction={deduction} />)}
    </section>
  );
}
