/** Assets/vn-assets.json의 표정 키. 인물 id 기준. */
interface MoodSet {
  /** 평소 */
  base: string;
  /** 증거에 한 번 찔렸을 때 */
  pressed: string;
  /** 그 진술이 더 버티지 못할 때 */
  broken: string;
}

const MOODS: Record<string, MoodSet> = {
  nayeon: { base: 'default', pressed: 'anxious', broken: 'tearful' },
  dohyeon: { base: 'relaxed', pressed: 'tense', broken: 'defensive' },
  minseok: { base: 'default', pressed: 'irritated', broken: 'shaken' },
  jeongho: { base: 'default', pressed: 'uneasy', broken: 'silent' },
  yujin: { base: 'default', pressed: 'tense', broken: 'confession' },
  jaehyeok: { base: 'default', pressed: 'hesitant', broken: 'resolved' },
  jihye: { base: 'default', pressed: 'composed', broken: 'restrained-anger' },
  taesik: { base: 'warm', pressed: 'cold', broken: 'displeased' },
  hyeonu: { base: 'default', pressed: 'serious', broken: 'silent' },
  seoyun: { base: 'smiling', pressed: 'tired', broken: 'tired' },
};

const FALLBACK: MoodSet = { base: 'default', pressed: 'default', broken: 'default' };

export const LAWYERED_MOOD = 'blank';

export function moodOf(personId: string, level: keyof MoodSet): string {
  return (MOODS[personId] ?? FALLBACK)[level];
}
