const evidenceImages = import.meta.glob<string>('../../Assets/evidence/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const portraitImages = import.meta.glob<string>('../../Assets/portraits/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const sceneImages = import.meta.glob<string>('../../Assets/scenes/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const eventImages = import.meta.glob<string>('../../Assets/events/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const interfaceImages = import.meta.glob<string>('../../Assets/interface/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const spriteImages = import.meta.glob<string>('../../Assets/sprites/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

function byName(images: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(images).map(([path, url]) => [path.replace(/^.*\/(.+)\.webp$/, '$1'), url]),
  );
}

const EVIDENCE_URLS = byName(evidenceImages);
const PORTRAIT_URLS = byName(portraitImages);
const SCENE_URLS = byName(sceneImages);

const EVENT_URLS = byName(eventImages);
const INTERFACE_URLS = byName(interfaceImages);
/** '인물/표정' → 주소 */
const SPRITE_URLS: Record<string, string> = Object.fromEntries(
  Object.entries(spriteImages).map(([path, url]) => [path.replace(/^.*\/sprites\/(.+)\.webp$/, '$1'), url]),
);

/** 방문객 칸에 플레이어 이름이 들어가야 해서 글로만 보여 주는 증거 */
const TEXT_ONLY = new Set(['E37']);

export function evidenceImage(id: string): string | undefined {
  return TEXT_ONLY.has(id) ? undefined : EVIDENCE_URLS[id];
}

export function portraitImage(name: string | undefined): string | undefined {
  return name ? PORTRAIT_URLS[name] : undefined;
}

export function sceneImage(name: string | undefined): string | undefined {
  return name ? SCENE_URLS[name] : undefined;
}

export function eventImage(name: string | undefined): string | undefined {
  return name ? EVENT_URLS[name] : undefined;
}

export function interfaceImage(name: string | undefined): string | undefined {
  return name ? INTERFACE_URLS[name] : undefined;
}

/** 표정이 없으면 그 인물의 기본 표정으로 돌아간다 */
export function spriteImage(portrait: string | undefined, mood: string | undefined, fallbackMood: string): string | undefined {
  if (!portrait) return undefined;
  return SPRITE_URLS[`${portrait}/${mood ?? fallbackMood}`] ?? SPRITE_URLS[`${portrait}/${fallbackMood}`];
}
