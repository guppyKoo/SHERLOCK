import { useState } from 'react';
import { PERSON_BY_ID, SUSPECT_IDS } from '../Content/People.ts';
import { ACCUSE_WARNING, DEDUCTIONS, REPORT_ITEMS } from '../Content/Story.ts';
import { setAccused, setReportItem, submitReport } from '../Game/Engine.ts';
import { canAttach, canSubmit } from '../Game/Selectors.ts';
import { useGame } from './GameContext.tsx';

const ACCUSE_VALUE = 'accuse';

export function ReportTab() {
  const { state, act } = useGame();
  const [isConfirming, setIsConfirming] = useState(false);
  const isAccusing = state.report.accused !== null;
  const hasReadFinal = state.viewedEvidence.includes('E08');

  const handleSubmit = () => {
    if (isAccusing && !isConfirming) {
      setIsConfirming(true);
      return;
    }
    act(submitReport);
  };

  return (
    <section className="detail wide">
      <h2>최종 보고서</h2>
      <p className="muted">
        항목마다 근거를 첨부하거나 판단을 보류한다. 근거는 추론 탭에서 입증한 것만 첨부할 수 있다.
      </p>
      {REPORT_ITEMS.map((item) => {
        const attachable = canAttach(state, item);
        const isDeath = item.id === 'R1';
        const value = isDeath && isAccusing ? ACCUSE_VALUE : state.report.items[item.id];
        const choose = (next: string) => {
          setIsConfirming(false);
          if (next === ACCUSE_VALUE) {
            act((current) => setAccused(current, SUSPECT_IDS[0]));
            return;
          }
          act((current) => {
            const cleared = isDeath ? setAccused(current, null) : current;
            return setReportItem(cleared, item.id, next === 'attached' ? 'attached' : 'withheld');
          });
        };
        return (
          <fieldset key={item.id} className="statement">
            <legend className="question">{item.title}</legend>
            <label className={attachable ? '' : 'disabled'}>
              <input type="radio" name={item.id} checked={value === 'attached'} disabled={!attachable} onChange={() => choose('attached')} />
              {' '}근거 첨부
              {attachable ? null : <small> — 아직 입증하지 못했다</small>}
            </label>
            <label>
              <input type="radio" name={item.id} checked={value === 'withheld'} onChange={() => choose('withheld')} />
              {' '}판단 보류
            </label>
            {isDeath ? (
              <label>
                <input type="radio" name={item.id} checked={value === ACCUSE_VALUE} onChange={() => choose(ACCUSE_VALUE)} />
                {' '}특정인의 살인으로 기록
              </label>
            ) : null}
            {isDeath && isAccusing ? (
              <label>
                지목할 사람{' '}
                <select
                  value={state.report.accused ?? ''}
                  onChange={(event) => {
                    setIsConfirming(false);
                    act((current) => setAccused(current, event.target.value));
                  }}
                >
                  {SUSPECT_IDS.map((id) => <option key={id} value={id}>{PERSON_BY_ID[id].name}</option>)}
                </select>
              </label>
            ) : null}
            {value === 'attached' ? (
              <p className="memo">
                {DEDUCTIONS.filter((d) => 'solved' in item.requires ? d.id === item.requires.solved : item.id === 'R6' && d.id === 'D8')
                  .map((d) => d.conclusion)
                  .join(' ')}
              </p>
            ) : null}
          </fieldset>
        );
      })}
      {!hasReadFinal && !isAccusing ? (
        <p className="warn">종합 감정서(수사 협조)를 읽어야 보고서를 제출할 수 있다.</p>
      ) : null}
      {isConfirming ? <p className="warn" role="alert">{ACCUSE_WARNING}</p> : null}
      <button type="button" className="primary" disabled={!canSubmit(state)} onClick={handleSubmit}>
        {isConfirming ? '그래도 제출한다' : '보고서 제출'}
      </button>
    </section>
  );
}
