import { has, presented } from '../Game/Conditions.ts';
import type { Condition } from '../Game/Types.ts';
import type { Topic } from './Model.ts';

const ch = (chapter: number, ...more: Condition[]): Condition => ({
  all: [{ chapter }, ...more],
});

/** docs/script.md 5절. {이름}은 플레이어가 입력한 이름으로 바뀐다. */
export const TOPICS: Topic[] = [
  // ── 김나연
  {
    id: 'NY-1',
    person: 'nayeon',
    when: ch(1),
    question: '오늘 서윤 씨와 이야기한 적이 있습니까?',
    statements: [
      {
        id: 'NY-1',
        text: '"아뇨, 오늘은 따로 얘기한 게 없어요. 화장실에 갔다가 선배를…… 그게 다예요."',
        rebuttals: [
          {
            evidence: 'E04',
            text: '"……신고할 때 제가 그렇게 말했네요. 점심 전에 탕비실에서 마주쳤어요. 인수받은 파일 위치를 물어봤고, 선배는 평소처럼 알려 줬어요. 정말 평소 같았어요. 말씀 안 드린 건, 제가 마지막으로 본 사람이 될까 봐서요."',
          },
        ],
      },
    ],
  },
  {
    id: 'NY-2',
    person: 'nayeon',
    when: ch(2),
    question: '두 사람이 사적으로 만난다는 걸 직접 봤습니까?',
    statements: [
      {
        id: 'NY-2',
        text: '"회사에서 들은 얘기예요. 저만 아는 것도 아니고요."',
        rebuttals: [
          {
            evidence: 'E09',
            text: '"……그 사진, 제가 찍은 거예요. 회의 때 선배 옆자리였는데 화면이 보였어요. 그 부분을 보고 친구한테 말했어요. 한 명한테만요."',
          },
        ],
      },
    ],
  },
  {
    id: 'NY-3',
    person: 'nayeon',
    when: has('E20'),
    question: '게시판 글도 나연 씨가 썼습니까?',
    statements: [
      {
        id: 'NY-3',
        text: '"아니에요. 저는 메신저로 한 명한테 말한 게 전부예요. 그 뒤에 어떻게 퍼졌는지는 저도 몰라요."',
        rebuttals: [
          {
            evidence: 'E21',
            text: '"저 글 올라온 날 저도 무서웠어요. 제가 한 말이랑 너무 비슷해서요. 근데 제가 쓴 건 아니에요."',
            memo: '최초 전달자는 확인됐다. 게시자는 확인되지 않았다.',
          },
        ],
      },
    ],
  },
  {
    id: 'NY-4',
    person: 'nayeon',
    when: ch(2, has('E24')),
    question: '서윤 씨의 프로젝트를 넘겨받았죠.',
    statements: [
      {
        id: 'NY-4',
        text: '"부장님이 정하신 거예요. 저는 공지를 보고 알았어요."',
        rebuttals: [
          {
            evidence: 'E24',
            text: '"9월 1일부터요. 이유는 못 들었어요. 선배가 자료를 넘겨주면서 \'잘 부탁해요\'라고만 했어요. 그때 뭐라도 물어볼 걸 그랬어요."',
          },
          {
            evidence: 'E23',
            text: '"……선배 자료를 참고한 건 맞아요. 과장님이 그 방향으로 다시 내 보라고 하셨어요. 그게 통과될 줄은 저도 몰랐어요."',
          },
        ],
      },
    ],
  },
  {
    id: 'NY-5',
    person: 'nayeon',
    when: { viewed: 'E10' },
    question: '나연 씨가 본 화면의 앞부분입니다.',
    note: '복원된 대화를 읽고 한참 뒤에야 입을 연다.',
    statements: [
      {
        id: 'NY-5',
        text: '"저는 뒤에만 봤어요. 정말이에요. ……이걸 알았으면 그런 말 안 했을 거예요. 그 말이 지금 무슨 소용인지 모르겠지만요."',
        rebuttals: [],
      },
    ],
  },

  // ── 이도현
  {
    id: 'DH-1',
    person: 'dohyeon',
    when: ch(1),
    question: '오늘 서윤 씨와 대화했습니까?',
    statements: [
      {
        id: 'DH-1',
        text: '"따로 할 이야기가 없었습니다. 서윤 대리가 요즘 개인적인 문제로 힘들어한다는 얘기는 들었습니다. 제가 몇 번 상담해 준 적은 있지만, 그 이상은 아닙니다."',
        rebuttals: [
          {
            evidence: 'E02',
            text: '"아, 복도에서 마주친 건 맞습니다. 인사 정도였죠. 그걸 대화라고 하시면 대화겠네요."',
            memo: '영상에는 소리가 없다. 만났다는 사실까지만 확인된다.',
          },
          {
            evidence: 'E03',
            text: '"임원층요? 대표님께 출시 일정 보고드렸습니다. 늘 있는 일입니다."',
          },
        ],
      },
    ],
  },
  {
    id: 'DH-2',
    person: 'dohyeon',
    when: ch(2),
    question: '서윤 씨와 업무 외로 만난 적이 있습니까?',
    statements: [
      {
        id: 'DH-2',
        text: '"상담해 준 적이 있다고 말씀드렸습니다. 선배로서요."',
        rebuttals: [
          {
            evidence: 'E09',
            text: '"……사적인 일을 이렇게 들추시는군요. 보시다시피 서윤 씨가 \'네\'라고 답했습니다. 서로 원해서 만난 겁니다. 저는 가정이 있는 사람이라 조용히 했을 뿐이고요."',
          },
        ],
      },
      {
        id: 'DH-3',
        when: presented('DH-2', 'E09'),
        text: '"서로 원해서 만난 겁니다."',
        rebuttals: [
          {
            evidence: 'E10',
            text: '(오래 읽지 않는다) "앞뒤가 잘린 대화입니다. 이런 식이라면 더 드릴 말씀이 없습니다. 이후로는 변호인과 함께 뵙겠습니다."',
          },
        ],
      },
    ],
  },

  // ── 최민석
  {
    id: 'MS-1',
    person: 'minseok',
    when: ch(1),
    question: '오늘 서윤 씨와 접촉이 있었습니까?',
    statements: [
      {
        id: 'MS-1',
        text: '"없었습니다. 업무적으로 갈등이 있었던 건 사실이지만, 저는 과장으로서 해야 할 일을 했을 뿐입니다."',
        rebuttals: [
          {
            evidence: 'E02',
            text: '"회의실 앞에서 기획안 일정을 물었습니다. 업무 얘기였고 일 분도 안 걸렸습니다. 접촉이라고 할 만한 게 아니라서 말씀 안 드렸습니다."',
          },
        ],
      },
    ],
  },
  {
    id: 'MS-2',
    person: 'minseok',
    when: ch(2, has('E18')),
    question: "반려 사유가 '재검토' 한 줄입니다. 무엇을 고쳐야 했죠?",
    statements: [
      {
        id: 'MS-2',
        text: '"누구에게나 같은 기준을 적용했습니다."',
        rebuttals: [
          { evidence: 'E18', text: '"4월부터 완성도가 떨어졌습니다. 숫자가 그걸 보여 주는 겁니다."' },
          { evidence: 'E17', text: '"그건 사적인 메시지입니다. 업무와는 별개입니다."' },
          {
            evidence: 'E23',
            text: '"윤재혁 씨가 그런 걸 적고 있었습니까. ……9월 건은 나연 씨에게 그 방향으로 내 보라고 한 게 맞습니다."',
          },
        ],
        combo: {
          evidences: ['E17', 'E18'],
          text: '"……3월까지는 통과시켰습니다. 그건 맞습니다. 다른 이름으로 올라온 안이 승인된 건, 지금은 설명을 못 하겠습니다."',
        },
      },
    ],
  },
  {
    id: 'MS-3',
    person: 'minseok',
    when: ch(2, has('E19')),
    question: '2026년 상반기 평가가 B에서 D로 바뀌었습니다.',
    statements: [
      {
        id: 'MS-3',
        text: '"제가 올린 건 B입니다. 조정은 제 권한이 아닙니다."',
        rebuttals: [
          {
            evidence: 'E19',
            text: '"보시는 대로 최종 승인은 부장님입니다. 조정 의견도 제가 쓴 문장이 아닙니다."',
          },
        ],
      },
    ],
  },
  {
    id: 'MS-4',
    person: 'minseok',
    when: { all: [{ viewed: 'E10' }, { has: 'E17' }] },
    question: '4월에 "이 차장님이랑은 잘만 만나던데"라고 보냈습니다. 이게 그 만남입니다.',
    note: '복원된 대화에서 눈을 떼지 못한다.',
    statements: [
      {
        id: 'MS-4',
        text: '"저는 둘이 만나는 줄로만 알았습니다. 그래서…… 그래서 그랬던 겁니다. 이런 건 줄은 몰랐습니다."',
        rebuttals: [],
      },
    ],
  },

  // ── 박정호
  {
    id: 'JH-1',
    person: 'jeongho',
    when: ch(1),
    question: '최근 팀에 문제가 있었습니까?',
    statements: [
      {
        id: 'JH-1',
        text: '"우리 팀은 업무 강도가 높은 편이지만 특별한 문제는 없었습니다. 한 대리가 개인적으로 힘들었던 것 같습니다."',
        rebuttals: [
          { evidence: 'E03', text: '"대표이사실은 출시 보고 때문에 갔습니다. 매주 있는 일입니다."' },
        ],
      },
    ],
  },
  {
    id: 'JH-2',
    person: 'jeongho',
    when: ch(2, { any: [{ has: 'E19' }, { has: 'E24' }] }),
    question: '평가 조정과 담당자 변경을 모두 부장님이 승인했습니다.',
    statements: [
      {
        id: 'JH-2',
        text: '"조직 운영상의 판단입니다. 개별 사유를 외부에 설명드릴 의무는 없습니다."',
        rebuttals: [
          { evidence: 'E19', text: '"조정 의견은 팀장의 종합 평가입니다. 그 이상은 말씀드리지 않겠습니다."' },
          { evidence: 'E24', text: '"신규 서비스 일정에 맞춘 재배치입니다."' },
        ],
      },
    ],
  },
  {
    id: 'JH-3',
    person: 'jeongho',
    when: ch(4, has('E26')),
    question: '2023년에도 같은 사람에 대한 신고가 있었습니다.',
    statements: [
      {
        id: 'JH-3',
        text: '"그 건은 인사팀이 조사해서 종결한 사안입니다."',
        rebuttals: [
          {
            evidence: 'E27',
            text: '"평가와 퇴사는 본인 사정으로 알고 있습니다. 서류에 그렇게 돼 있지 않습니까."',
          },
        ],
      },
    ],
  },
  {
    id: 'JH-4',
    person: 'jeongho',
    when: ch(6),
    question: '서윤 씨의 신고 보고를 받은 적이 있습니까?',
    statements: [
      {
        id: 'JH-4',
        text: '"우리 팀에서 공식적으로 문제 된 일은 없었습니다."',
        rebuttals: [
          {
            evidence: 'E29',
            text: '"……인사팀으로 접수된 건입니다. 저는 접수됐다는 통보만 받았습니다."',
          },
          {
            evidence: 'E31',
            text: '(안경을 벗어 닦는다) "수신인에 제 이름이 있는 건 맞습니다. 메일을 받았고, 9월 1일 업무 조정은 제가 결재했습니다. 그 이상은 드릴 말씀이 없습니다."',
            memo: '메일을 받았다는 것과 9월 1일 결재까지 확인된다. 그 밖의 행동은 이 문서로 알 수 없다.',
          },
        ],
      },
    ],
  },
  {
    id: 'JH-5',
    person: 'jeongho',
    when: has('E34'),
    question: '서윤 씨의 이직 시도를 대표에게 보고했습니까?',
    statements: [
      {
        id: 'JH-5',
        text: '"팀원의 이탈 가능성을 보고하는 건 팀장의 통상 업무입니다. 그 뒤에 무슨 일이 있었는지는 저도 모릅니다."',
        rebuttals: [],
      },
    ],
  },

  // ── 정유진
  {
    id: 'YJ-1',
    person: 'yujin',
    when: ch(1),
    question: '서윤 씨와는 어떤 사이였습니까?',
    statements: [
      {
        id: 'YJ-1',
        text: '"예전에는 친했어요. 그런데 어느 순간부터 저한테 아무 이야기도 하지 않더라고요."',
        rebuttals: [
          { evidence: 'E03', text: '"인사팀에는 서류 낼 게 있었어요. 오늘 일과는 상관없어요."' },
        ],
      },
    ],
  },
  {
    id: 'YJ-2',
    person: 'yujin',
    when: ch(3, has('E22')),
    question: '8월에 서윤 씨와 나눈 대화입니다.',
    statements: [
      {
        id: 'YJ-2',
        text: '"……맞아요, 그 메시지. 돕겠다고 했고, 못 했어요. 이유는 지금은 말 못 해요. 죄송해요."',
        rebuttals: [],
      },
    ],
  },
  {
    id: 'YJ-3',
    person: 'yujin',
    when: ch(4, has('E26')),
    question: '2023년 신고서에 참고인으로 이름이 있습니다.',
    statements: [
      {
        id: 'YJ-3',
        text: '"지혜 씨 때 참고인이었어요. 조사는 두 주도 안 돼서 끝났고, 저는 한 번 불려 갔어요. 그게 다예요."',
        rebuttals: [],
      },
    ],
  },
  {
    id: 'YJ-4',
    person: 'yujin',
    when: ch(6),
    question: '서윤 씨가 함께 증언해 달라고 했습니까?',
    statements: [
      {
        id: 'YJ-4a',
        text: '"나중에는 아무 말도 하지 않았어요. 부탁받은 적 없어요."',
        rebuttals: [
          {
            evidence: 'E22',
            text: '"……부탁받았어요. 제가 \'같이 이야기해 볼게\'라고 답했고요. 엿새 뒤에 제가 먼저 그만뒀어요."',
          },
        ],
      },
      {
        id: 'YJ-4b',
        text: '"전에도 이런 일이 있었는지는 저는 몰라요."',
        rebuttals: [
          {
            evidence: 'E26',
            text: '"알아요. 제 이름이 거기 있잖아요. 서윤이한테도 제가 말했어요. 지혜 씨 어떻게 됐는지 기억하냐고."',
          },
        ],
      },
      {
        id: 'YJ-4c',
        text: '"제가 스스로 빠진 거예요. 누가 시킨 게 아니에요."',
        rebuttals: [
          {
            evidence: 'E31',
            text: '(메일의 날짜를 손가락으로 짚는다) "24일. ……저는 25일에 철회했어요."',
          },
        ],
      },
    ],
  },
  {
    id: 'YJ-5',
    person: 'yujin',
    when: has('E34'),
    question: '지금 하신 말을 기록해도 되겠습니까?',
    statements: [
      { id: 'YJ-5', text: '"이걸 적으셔도 돼요. 제 이름으로요."', rebuttals: [] },
    ],
  },

  // ── 윤재혁
  {
    id: 'JY-1',
    person: 'jaehyeok',
    when: ch(1),
    question: '서윤 씨와 가까웠다고 들었습니다.',
    statements: [
      {
        id: 'JY-1',
        text: '"저는 정말 아무것도 모릅니다. 저한테 물어보셔도 드릴 말씀이 없어요."',
        rebuttals: [],
      },
    ],
  },
  {
    id: 'JY-2',
    person: 'jaehyeok',
    when: ch(2),
    question: '추측은 빼고, 서윤 씨가 겪은 일 중 직접 본 것만 말씀해 주세요.',
    statements: [
      {
        id: 'JY-2',
        text: '"직접 본 것만요. ……그건 말할 수 있어요. 제가 날짜를 적어 둔 게 있습니다. 기억하는 날짜부터 보시겠어요?"',
        rebuttals: [],
      },
    ],
  },
  {
    id: 'JY-3',
    person: 'jaehyeok',
    when: ch(3, { heard: 'JY-2' }),
    question: '서윤 씨가 한 말을, 재혁 씨의 해석 없이 그대로 전해 주세요.',
    statements: [
      {
        id: 'JY-3',
        text: '"제 말로 옮기면 틀릴 것 같아요. 선배가 직접 쓴 게 있습니다. 맡아 달라고 한 자료 중에요. 이건…… 선배가 누가 읽어 주길 바랐던 거니까, 드릴게요."',
        rebuttals: [],
      },
    ],
  },
  {
    id: 'JY-4',
    person: 'jaehyeok',
    when: ch(6, has('E23')),
    question: '맡아 둔 자료가 더 있죠.',
    statements: [
      {
        id: 'JY-4',
        text: '"나머지는 못 드려요. 지혜 선배가 어떻게 됐는지 저도 들었어요. 제가 낸 걸 회사가 알면요."',
        rebuttals: [
          { evidence: 'E28', text: '"……그러니까요. 그래서 못 드리는 거예요."' },
          {
            evidence: 'E31',
            text: '"이걸 경찰이 갖고 있어요? 그럼 제가 낸다고 해서 저 혼자 한 말이 되는 건 아니네요. ……선배가 그랬어요. 회사 사람 말고, 밖에서 온 사람한테 주라고. 이직하려던 기록이에요. 세 번이요."',
          },
        ],
      },
    ],
  },
  {
    id: 'JY-5',
    person: 'jaehyeok',
    when: has('E36', 'E37'),
    question: "서윤 씨가 말한 '밖에서 온 사람'이 누군지 알고 있었습니까?",
    statements: [
      {
        id: 'JY-5',
        text: '"이름은 몰랐어요. 목요일에 누가 온다고만 했어요. 그날 선배가 오랜만에 좀 웃었어요. ……{이름} 탐정님이었네요."',
        rebuttals: [],
      },
    ],
  },

  // ── 서지혜 (외부 면담)
  {
    id: 'SJ-1',
    person: 'jihye',
    when: has('E25', 'E26', 'E27'),
    question: '2023년에 무슨 일이 있었는지 듣고 싶습니다.',
    note: '그는 한동안 컵만 내려다보다가 말하기 시작했다. 증언은 기록으로 남겼다.',
    statements: [
      {
        id: 'SJ-1',
        text: '"그 회사에서는 이도현을 건드리면 안 됐어요. 다들 알고 있었죠. ……서윤 씨가 죽었다고요? 그때 제대로 조사했더라면 달라졌을까요?"',
        rebuttals: [],
      },
    ],
  },
  {
    id: 'SJ-2',
    person: 'jihye',
    when: has('E28'),
    question: '지금 이 이야기를 기록으로 남겨도 되겠습니까?',
    statements: [
      {
        id: 'SJ-2',
        text: '"남기세요. 그때는 아무도 안 남겼으니까요. 제 이름은 쓰셔도 돼요. 이제는 거기 안 다니니까."',
        rebuttals: [],
      },
    ],
  },
  {
    id: 'SJ-3',
    person: 'jihye',
    when: has('E28', 'E19'),
    question: '서윤 씨의 평가도 A에서 D가 됐습니다.',
    note: '인사평가 변경 내역을 오래 본다.',
    memo: '문장이 비슷하다는 것은 서지혜의 인상이다. 서지혜의 평가 조정 의견 원문은 확보하지 못했다.',
    statements: [
      {
        id: 'SJ-3',
        text: '"조정 의견 문장이 저 때랑 거의 같네요. 사람만 바꿔서 쓴 것처럼."',
        rebuttals: [],
      },
    ],
  },

  // ── 강태식 (대표이사실)
  {
    id: 'TS-0',
    person: 'taesik',
    when: ch(7),
    question: '맞은편 의자에 앉는다.',
    note: '통유리 너머로 저녁의 서울이 내려다보인다. 강태식은 당신이 앉기를 기다렸다가 입을 열었다. "탐정님. 회사라는 곳은 수많은 사람의 생계가 걸려 있는 곳입니다."',
    statements: [
      {
        id: 'TS-1',
        text: '"신고가 있었다는 건 이번에 처음 들었습니다. 인사팀이 절차대로 처리했겠지요."',
        rebuttals: [
          {
            evidence: 'E31',
            text: '"……그 메일은 사안이 커지지 않게 살피라는 뜻이었습니다. 조사를 막으라는 말로 읽으신다면 그건 탐정님의 해석입니다."',
            memo: "'공식 조사나 징계는 당분간 진행하지 마십시오.' 해석이 필요한 문장이 아니다.",
          },
        ],
      },
      {
        id: 'TS-2',
        text: '"신고는 인사팀이 검토해서 사적인 갈등으로 판단한 겁니다. 본인도 받아들였을 겁니다."',
        rebuttals: [
          {
            evidence: 'E30',
            text: '"통보 기록이 없다는 건 행정상의 누락일 겁니다."',
            memo: '종결을 통보한 기록이 없다. 받아들일 기회가 있었는지 확인되지 않는다.',
          },
        ],
      },
      {
        id: 'TS-3',
        text: '"퇴사는 본인의 자유입니다. 회사가 직원의 이직까지 관여하지는 않습니다."',
        rebuttals: [
          {
            evidence: 'E38',
            text: '오르비스테크의 10월 7일 통지를 내려놓는다. "채용은 그 회사의 결정입니다."',
          },
          {
            evidence: 'E31',
            requires: presented('TS-3', 'E38'),
            text: '10월 6일 메일을 그 옆에 놓는다. "이 사람은 회사를 떠나려고 했습니다. 세 번이나요." 강태식은 두 장의 날짜를 번갈아 본다. 창밖으로 시선을 옮긴다. 대답하지 않는다.',
            memo: '침묵은 자백이 아니다. 기록할 수 있는 것은 10월 6일의 메일과 10월 7일의 통지가 하루 차이라는 사실이다. 나머지 두 건에 대해서는 근거가 없다.',
          },
        ],
      },
    ],
  },
];

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(
  TOPICS.map((topic) => [topic.id, topic]),
);

export const STATEMENT_BY_ID = Object.fromEntries(
  TOPICS.flatMap((topic) =>
    topic.statements.map((statement) => [statement.id, { statement, topic }] as const),
  ),
);

/** 이 제시 이후 이도현은 변호인을 통해서만 답한다 */
export const LAWYER_TRIGGER = { statement: 'DH-3', evidence: 'E10' };

export const CEO_PROPOSAL = {
  after: 'TS-0',
  lines: [
    '"한 사람의 문제 때문에 이백 명의 직원이 피해를 보는 것이 옳습니까?"',
    '그는 서랍에서 봉투를 꺼내 탁자 가운데에 놓는다.',
    '"경위는 경찰이 정리했습니다. 탐정님의 일은 여기까지로 하시죠. 그동안의 수고에 대해서는 회사가 자문 계약으로 예우하겠습니다."',
  ],
  declineKnown: '"제 의뢰인은 따로 있습니다."',
  declineUnknown: '"저는 아직 의뢰인을 만나지 못했습니다."',
};
