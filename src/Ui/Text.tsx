import type { ReactNode } from 'react';

const NAME_TOKEN = '{이름}';

export function fill(text: string, playerName: string): string {
  return text.split(NAME_TOKEN).join(playerName);
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter((part) => part.length > 0);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*')) return <em key={key}>{part.slice(1, -1)}</em>;
    return <span key={key}>{part}</span>;
  });
}

function splitRow(line: string): string[] {
  return line
    .replace(/^\s*\|/, '')
    .replace(/\|\s*$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTable(lines: string[]): boolean {
  return lines.length >= 2 && lines[0].includes('|') && /^[\s|:-]+$/.test(lines[1]) && lines[1].includes('-');
}

function renderBlock(block: string, index: number): ReactNode {
  const lines = block.split('\n');
  const key = `block-${index}`;
  if (/^-{3,}$/.test(block.trim())) return <hr key={key} />;
  if (isTable(lines)) {
    const [head, , ...rows] = lines;
    return (
      <div className="doc-table-wrap" key={key}>
        <table>
          <thead>
            <tr>{splitRow(head).map((cell, i) => <th key={i}>{cell}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>{splitRow(row).map((cell, c) => <td key={c}>{renderInline(cell, `${key}-${r}-${c}`)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (lines.every((line) => /^- /.test(line))) {
    return <ul key={key}>{lines.map((line, i) => <li key={i}>{renderInline(line.slice(2), `${key}-${i}`)}</li>)}</ul>;
  }
  if (lines.every((line) => /^\d+\. /.test(line))) {
    return <ol key={key}>{lines.map((line, i) => <li key={i}>{renderInline(line.replace(/^\d+\. /, ''), `${key}-${i}`)}</li>)}</ol>;
  }
  return (
    <p key={key}>
      {lines.map((line, i) => (
        <span key={i}>
          {renderInline(line, `${key}-${i}`)}
          {i < lines.length - 1 ? <br /> : null}
        </span>
      ))}
    </p>
  );
}

interface DocTextProps {
  body: string;
}

/** 증거 본문이 쓰는 문법(굵게·기울임·목록·표·구분선)만 React 노드로 그린다 */
export function DocText({ body }: DocTextProps) {
  const blocks = body.split(/\n{2,}/).filter((block) => block.trim().length > 0);
  return <div className="doc-text">{blocks.map(renderBlock)}</div>;
}
