import { useState } from "react";
import type { FormEvent } from "react";
import { CONTENT_NOTICE } from "../Content/Story.ts";
import { NAME_MAX_LENGTH, normalizeName } from "../Game/Engine.ts";
import { interfaceImage } from "./Assets.ts";

const KEY_VISUAL = interfaceImage("title-key-visual");

interface StartScreenProps {
  canContinue: boolean;
  notice: string | null;
  onStart: (name: string) => void;
  onContinue: () => void;
}

export function StartScreen({
  canContinue,
  notice,
  onStart,
  onContinue,
}: StartScreenProps) {
  const [name, setName] = useState("");
  const [isNaming, setIsNaming] = useState(!canContinue);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (normalizeName(name).length === 0) {
      setError("이름을 적어야 기록을 시작할 수 있습니다.");
      return;
    }
    onStart(name);
  };

  return (
    <div className="start-wrap">
      {KEY_VISUAL ? <img className="start-bg" src={KEY_VISUAL} alt="" /> : null}
      <main className="start">
        <p className="eyebrow">세림테크 사건 기록</p>
        <h1>Sherlock</h1>
        <section className="notice" aria-label="내용 안내">
          <h2>내용 안내</h2>
          {CONTENT_NOTICE.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
        {notice ? (
          <p className="warn" role="status">
            {notice}
          </p>
        ) : null}
        {isNaming ? (
          <form className="name-form" onSubmit={handleSubmit}>
            <p>사건 기록의 첫 줄에 조사자의 이름을 적는다.</p>
            <label htmlFor="player-name">조사자</label>
            <input
              id="player-name"
              value={name}
              maxLength={NAME_MAX_LENGTH}
              autoComplete="off"
              autoFocus
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
            />
            {error ? (
              <p className="warn" role="alert">
                {error}
              </p>
            ) : null}
            <div className="row">
              <button type="submit" className="primary">
                기록 시작
              </button>
              {canContinue ? (
                <button type="button" onClick={() => setIsNaming(false)}>
                  돌아가기
                </button>
              ) : null}
            </div>
            {canContinue ? (
              <p className="muted">
                새로 시작하면 이어 오던 기록은 지워집니다.
              </p>
            ) : null}
          </form>
        ) : (
          <div className="row">
            <button type="button" className="primary" onClick={onContinue}>
              이어서 보기
            </button>
            <button type="button" onClick={() => setIsNaming(true)}>
              새 사건 기록 열기
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
