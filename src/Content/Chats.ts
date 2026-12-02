/** 메신저형 증거의 발신자 구조. side 'right'는 그 화면의 주인이다. */
export type ChatLine =
  | { kind: 'date'; text: string }
  | { kind: 'note'; text: string }
  | { kind: 'message'; side: 'left' | 'right'; from: string; text: string };

const left = (from: string, text: string): ChatLine => ({ kind: 'message', side: 'left', from, text });
const right = (from: string, text: string): ChatLine => ({ kind: 'message', side: 'right', from, text });
const date = (text: string): ChatLine => ({ kind: 'date', text });
const note = (text: string): ChatLine => ({ kind: 'note', text });

export const CHATS: Record<string, ChatLine[]> = {
  E09: [
    date('2026년 6월 12일'),
    left('이도현', '오늘 저녁에 볼 수 있지?'),
    right('한서윤', '네. 알겠습니다.'),
    left('이도현', '다른 사람한테는 이야기하지 말고.'),
    right('한서윤', '네.'),
    note('김나연은 우연히 보게 된 대화 일부를 동료에게 전달한 적이 있다.'),
  ],
  E10: [
    date('2026년 6월 12일'),
    right('한서윤', '차장님, 이제 그만하고 싶어요. 제발 부탁드릴게요.'),
    left('이도현', '내가 가지고 있는 거 잊은 건 아니지?'),
    right('한서윤', '저 정말 너무 힘들어요.'),
    left('이도현', '오늘 저녁에 볼 수 있지?'),
    right('한서윤', '네. 알겠습니다.'),
    left('이도현', '다른 사람한테는 이야기하지 말고.'),
  ],
  E17: [
    date('2026년 3월 18일'),
    left('최민석', '서윤 씨, 우리 회사 밖에서도 좀 만나보면 어떨까?'),
    right('한서윤', '죄송해요. 저는 그냥 좋은 직장 동료로 지내고 싶어요.'),
    left('최민석', '그래. 내가 괜한 말을 했네.'),
    date('2026년 4월 3일'),
    left('최민석', '이 차장님이랑은 회사 밖에서도 잘만 만나던데.'),
    right('한서윤', '그런 이야기는 하지 말아 주세요.'),
  ],
  E20: [
    date('2026년 6월 15일 · 동료와의 대화'),
    right('김나연', '야 우리 팀 한 대리님이랑 이 차장님 있잖아.'),
    left('동료', '왜?'),
    right('김나연', '둘이 뭔가 있는 것 같아. 저번에 메시지 봤는데 따로 만나더라고.'),
    left('동료', '이 차장님 결혼하지 않았어?'),
    right('김나연', '그러니까. 근데 다른 사람한테는 말하지 마.'),
  ],
  E22: [
    date('2026년 8월 19일'),
    right('한서윤', '언니, 저 이번에는 정말 신고하려고요.'),
    left('정유진', '서윤아. 네가 무슨 일 겪었는지 나도 알아. 그런데 지혜 씨 어떻게 됐는지 기억하지?'),
    right('한서윤', '언니가 옆에서 이야기해 주면 이번에는 다르지 않을까요?'),
    left('정유진', '그래. 내가 같이 이야기해 볼게.'),
    date('2026년 8월 25일'),
    left('정유진', '미안해. 나도 더 이상 도와주기는 어려울 것 같아.'),
    right('한서윤', '무슨 일 있었어요?'),
    note('읽음 · 이후 답장 없음'),
  ],
};
