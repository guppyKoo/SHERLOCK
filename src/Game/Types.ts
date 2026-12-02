export type EvidenceId = string;
export type TopicId = string;
export type StatementId = string;
export type DeductionId = string;
export type PersonId = string;

export type Condition =
  | { chapter: number }
  | { has: EvidenceId }
  | { viewed: EvidenceId }
  | { heard: TopicId }
  | { presented: { statement: StatementId; evidence: EvidenceId } }
  | { solved: DeductionId }
  | { ceo: CeoMeeting }
  | { all: Condition[] }
  | { any: Condition[] };

export type CeoMeeting = 'none' | 'declined' | 'accepted';
export type ReportItemId = 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6';
export type ReportChoice = 'attached' | 'withheld';
export type EndingId =
  | 'silence'
  | 'wrongCulprit'
  | 'truth'
  | 'incomplete'
  | 'oneMan'
  | 'tragedy';

export type Presentation = { statement: StatementId; evidence: EvidenceId };

export type GameState = {
  version: 1;
  playerName: string;
  chapter: number;
  introShown: number;
  ownedEvidence: EvidenceId[];
  viewedEvidence: EvidenceId[];
  heardTopics: TopicId[];
  presentations: Presentation[];
  solvedDeductions: DeductionId[];
  ceoMeeting: CeoMeeting;
  report: {
    items: Record<ReportItemId, ReportChoice>;
    accused: PersonId | null;
    submitted: boolean;
  };
  ending: EndingId | null;
  seenEndings: EndingId[];
};

export const REPORT_ITEM_IDS: ReportItemId[] = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'];
export const LAST_CHAPTER = 7;
export const DEDUCTION_SIZE = 3;
