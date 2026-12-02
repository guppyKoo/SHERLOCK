import rawEvidence from '../evidence.json' with { type: 'json' };
import { has, presented } from '../Game/Conditions.ts';
import type { Condition } from '../Game/Types.ts';
import type { Evidence, EvidenceRule } from './Model.ts';

const ch = (chapter: number, ...more: Condition[]): Condition => ({
  all: [{ chapter }, ...more],
});

/** docs/rules.md 4절(해금)과 docs/script.md 8절(확인 범위) */
const RULES: Record<string, EvidenceRule> = {
  E01: { acquire: 'place', unlock: ch(1), scope: '외상과 다툼의 흔적이 없다는 것까지 확인된다. 사망 원인은 이 기록으로 알 수 없다.' },
  E02: { acquire: 'place', unlock: ch(1), scope: '이도현과 최민석이 각각 당일 서윤과 마주 서 있었다는 것까지 확인된다. 소리는 없다.' },
  E03: { acquire: 'place', unlock: ch(1), scope: '당일 누가 어느 구역에 출입했는지까지 확인된다. 거기서 무엇을 했는지는 알 수 없다.' },
  E04: { acquire: 'place', unlock: ch(1), scope: '김나연이 신고 직전까지 서윤의 상태를 본 적이 있다는 것까지 확인된다.' },
  E05: { acquire: 'place', unlock: ch(1), scope: '서윤이 이직을 준비하고 있었다는 것까지 확인된다.' },
  E06: { acquire: 'place', unlock: ch(3), scope: '외력에 의한 사망 가능성이 낮다는 것까지 확인된다. 사인은 아직 나오지 않았다.' },
  E07: { acquire: 'place', unlock: ch(5), scope: '사인이 급성 약물 중독이고 정상 처방 이력이 없다는 것까지 확인된다. 출처는 알 수 없다.' },
  E08: { acquire: 'place', unlock: ch(7), scope: '사망 경위에 대한 종합 판단이다. 그 이전의 범죄는 별개라고 문서가 스스로 밝힌다.' },
  E09: { acquire: 'place', unlock: ch(2), scope: '6월 12일에 이런 문장이 오갔다는 것까지 확인된다. 그 앞에 무엇이 있었는지는 이 화면에 없다.' },
  E10: { acquire: 'place', unlock: ch(3, presented('DH-2', 'E09')), scope: '같은 날 대화의 앞부분에 거절과 위협이 있었다는 것까지 확인된다.' },
  E11: { acquire: 'auto', unlock: { heard: 'JY-3' }, scope: '서윤 본인의 진술이다. 다른 자료와 맞물릴 때 힘을 갖는다.' },
  E12: { acquire: 'place', unlock: ch(3, has('E10', 'E11')), scope: "이도현의 기기에 불법 촬영물과 협박 메시지가 있었다는 것까지 확인된다. 다른 피해자는 '추정'이다." },
  E13: { acquire: 'place', unlock: ch(3, has('E05')), scope: '서윤이 10월 28일 외부 기관에 도움을 청했다는 것까지 확인된다.' },
  E14: { acquire: 'place', unlock: ch(3, has('E05')), scope: '서윤이 비자발적 약물 노출을 호소했고 치료를 상담했다는 것까지 확인된다.' },
  E15: { acquire: 'place', unlock: ch(5), scope: '과거에 조사와 신고가 있었다는 것까지 확인된다. 대부분 종결됐고, 현재 혐의의 증거가 아니다.' },
  E16: { acquire: 'place', unlock: ch(5, has('E07', 'E12', 'E14')), scope: '재단에서 유출 정황이 확인됐고 수사 중이라는 것까지 확인된다. 누가 관여했는지는 미정이다.' },
  E17: { acquire: 'place', unlock: ch(2), scope: '최민석이 3월 18일 거절당했고 4월 3일 이도현을 언급했다는 것까지 확인된다.' },
  E18: { acquire: 'place', unlock: ch(2), scope: '4월부터 반려가 급증했고 유사안이 다른 이름으로 승인됐다는 것까지 확인된다. 이유는 적혀 있지 않다.' },
  E19: { acquire: 'place', unlock: ch(2), scope: '2026년 상반기 평가가 B에서 D로 조정됐고 박정호가 승인했다는 것까지 확인된다.' },
  E20: { acquire: 'auto', unlock: presented('NY-2', 'E09'), scope: '김나연이 6월 15일 동료 한 명에게 추측을 전했다는 것까지 확인된다.' },
  E21: { acquire: 'place', unlock: ch(2), scope: '7월 2일 소문이 게시판에 올라왔다는 것까지 확인된다. 누가 썼는지는 알 수 없다.' },
  E22: { acquire: 'place', unlock: ch(3), scope: '정유진이 8월 19일 돕겠다고 했고 25일 물러섰다는 것까지 확인된다. 이유는 적혀 있지 않다.' },
  E23: { acquire: 'auto', unlock: { heard: 'JY-2' }, scope: '윤재혁이 직접 보고 들은 네 날의 기록이다. 그가 본 것까지만 확인된다.' },
  E24: { acquire: 'place', unlock: ch(2), scope: '9월 1일 서윤의 프로젝트가 김나연에게 넘어갔고 박정호가 승인했다는 것까지 확인된다.' },
  E25: { acquire: 'place', unlock: ch(4), scope: '2023년 팀에 서지혜가 있었고 지금은 없다는 것까지 확인된다.' },
  E26: { acquire: 'place', unlock: ch(4, { viewed: 'E25' }), scope: '2023년 5월 이도현에 대한 신고가 있었고 조사가 종결됐다는 것까지 확인된다.' },
  E27: { acquire: 'place', unlock: ch(4, { viewed: 'E25' }), scope: "신고 후 50일 사이의 인사 조치 날짜들이 확인된다. 사유는 '개인 사정'으로만 적혀 있다." },
  E28: { acquire: 'auto', unlock: { heard: 'SJ-1' }, scope: '서지혜 본인의 증언이다. 인사 기록의 날짜와 맞물린다.' },
  E29: { acquire: 'place', unlock: ch(6), scope: '서윤이 8월 20일 무엇을 신고하고 무엇을 요청했는지 확인된다.' },
  E30: { acquire: 'place', unlock: ch(6), scope: '신고가 접수부터 종결까지 15일이 걸렸고 통보 기록이 없다는 것까지 확인된다.' },
  E31: { acquire: 'place', unlock: ch(6), scope: '대표가 조사 보류를 지시했고, 10월 6일 인사팀장이 채용 중단을 회신했다는 것까지 확인된다. 어느 기업인지는 적혀 있지 않다.' },
  E32: { acquire: 'place', unlock: ch(4), scope: '이도현이 대표 추천으로 기준 미달 평가에도 채용됐다는 것까지 확인된다.' },
  E33: { acquire: 'place', unlock: ch(4), scope: '대표와 재단 원장이 오랜 친분과 사업 관계에 있다는 것까지 확인된다. 친분은 행위가 아니다.' },
  E34: {
    acquire: 'auto',
    unlock: { all: [presented('YJ-4a', 'E22'), presented('YJ-4b', 'E26'), presented('YJ-4c', 'E31')] },
    scope: '정유진이 대표에게 불려 갔고, 박정호가 이직 시도를 보고했다고 들었다는 것까지 확인된다.',
  },
  E35: { acquire: 'start', unlock: ch(1), scope: '누군가 11월 19일에 조사를 의뢰했다는 것까지 확인된다. 발신인은 적혀 있지 않다.' },
  E36: { acquire: 'place', unlock: ch(7), scope: '회의실 A를 11월 19일에 예약한 사람이 한서윤이라는 것까지 확인된다.' },
  E37: { acquire: 'place', unlock: ch(7), scope: '당신의 방문을 신청한 사람이 한서윤이라는 것까지 확인된다.' },
  E38: { acquire: 'auto', unlock: { all: [{ has: 'E23' }, presented('JY-4', 'E31')] }, scope: "세 번의 채용이 무산됐고, 오르비스테크는 '경영진의 결정'이라고 말했다는 것까지 확인된다." },
  E39: { acquire: 'place', unlock: ch(7, has('E36', 'E37')), scope: '서윤이 무엇을 조사해 달라고 하려 했는지 확인된다.' },
  E40: { acquire: 'place', unlock: { viewed: 'E39' }, scope: '서윤이 다섯 해 동안 남긴 여섯 날의 기록이다.' },
};

type RawEvidence = { id: string; title: string; body: string; chapter: number };

function toEvidence(raw: RawEvidence): Evidence {
  const rule = RULES[raw.id];
  if (!rule) throw new Error(`증거 규칙이 없습니다: ${raw.id}`);
  return { id: raw.id, title: raw.title, body: raw.body, chapter: raw.chapter, ...rule };
}

export const EVIDENCE: Evidence[] = (rawEvidence as RawEvidence[]).map(toEvidence);

export const EVIDENCE_BY_ID: Record<string, Evidence> = Object.fromEntries(
  EVIDENCE.map((item) => [item.id, item]),
);

export const EVIDENCE_TOTAL = EVIDENCE.length;
